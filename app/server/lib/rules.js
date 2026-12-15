'use strict';

const {
  KT_COLS,
  getDb,
  loadShopsBase,
  identify,
  touch,
} = require('./store');
const { setSecret } = require('./password');
const {
  KT_BAD_KEYS,
  nowMs,
  iso,
  norm,
  clean,
  rid: _rid,
  randomCode,
  distanceKm,
  parseTimeMs,
  normHeaders,
} = require('./util');

const KT_RECOVERY_TTL_MS = 15 * 60 * 1000;
const KT_PAY_WINDOW_MS = 20 * 60 * 1000;
const KT_RANK = { placed: 0, preparing: 1, ready: 2, completed: 3 };
const KT_UNPAID = { unpaid: true, review: true, rejected: true };

function cloudName() {
  return String(process.env.CLOUDINARY_CLOUD_NAME ?? '').trim();
}

function isHostedMedia(v) {
  if (!v) return false;
  if (v.startsWith('/api/media/')) return true;
  if (v.startsWith('/uploads/')) return true;
  const c = cloudName();
  return c !== '' && v.startsWith(`https://res.cloudinary.com/${c}/`);
}

function productOwner(d, id) {
  const base = loadShopsBase();
  return String(d.cols['patch.products'][id]?.shopId ?? base.productShop[id] ?? '');
}

function minimalAccount(a) {
  return {
    storeId: '',
    shopId: a.shopId ?? null,
    shopName: a.shopName ?? null,
    status: a.status ?? 'approved',
    isDemo: !!a.isDemo,
  };
}

function viewCol(d, col, ctx) {
  const src = d.cols[col] ?? {};
  const out = {};
  const admin = ctx.role === 'admin';
  const partner = ctx.role === 'partner';
  const customer = ctx.role === 'customer';

  switch (col) {
    case 'orders':
      for (const [id, r] of Object.entries(src)) {
        if (
          admin ||
          (partner && r.shopId === ctx.shopId) ||
          (customer && r.customerId === ctx.customerId)
        ) {
          out[id] = r;
        }
      }
      return out;
    case 'customers':
      for (const [id, r] of Object.entries(src)) {
        if (admin || (customer && id === ctx.customerId)) out[id] = r;
      }
      return out;
    case 'accounts':
      for (const [id, r] of Object.entries(src)) {
        if (admin || r._d === ctx.deviceId || (partner && id === ctx.storeId)) {
          out[id] = r;
        } else {
          out[`~${r.shopId ?? ''}`] = minimalAccount(r);
        }
      }
      return out;
    case 'recovery':
      for (const [id, r] of Object.entries(src)) {
        if (admin || r._d === ctx.deviceId) out[id] = r;
      }
      return out;
    case 'activity':
      return admin ? src : out;
    case 'messages':
      for (const [id, r] of Object.entries(src)) {
        if (admin || (partner && r.shopId === ctx.shopId)) out[id] = r;
      }
      return out;
    case 'reviews':
      for (const [id, r] of Object.entries(src)) {
        if (
          admin ||
          (partner && r.shopId === ctx.shopId) ||
          (customer && r.customerId === ctx.customerId)
        ) {
          out[id] = r;
        }
      }
      return out;
    default:
      return src;
  }
}

function statusMoveAllowed(from, to) {
  if (from === to) return true;
  if (from === 'completed' || from === 'cancelled') return false;
  if (to === 'cancelled') return true;
  return (KT_RANK[to] ?? -1) > (KT_RANK[from] ?? 99);
}

function shopSession(d, shopId) {
  return Number(d.cols['patch.shops'][shopId]?.sessionNo ?? 0);
}

function isShowcaseListing(d, shopId) {
  return d.cols['patch.shops'][shopId]?.listingOnly === true;
}

function shopIsOpen(d, shopId) {
  const base = loadShopsBase();
  const v = d.cols['patch.shops'][shopId]?.open;
  if (typeof v === 'boolean') return v;
  return base.shopOpen[shopId] === true;
}

function isSample(o) {
  return !!o.isDemo || /^DEMO-/.test(String(o.id ?? ''));
}

function closeBlockers(d, shopId) {
  const check = [];
  const toPay = [];
  const preparing = [];
  const ready = [];
  for (const o of Object.values(d.cols.orders ?? {})) {
    if (o.shopId !== shopId || isSample(o)) continue;
    const status = o.status ?? '';
    if (status === 'placed') {
      const ps = o.payment?.status ?? 'unpaid';
      if (ps === 'review') check.push(o);
      else if (ps === 'paid') preparing.push(o);
      else toPay.push(o);
    } else if (status === 'preparing') preparing.push(o);
    else if (status === 'ready') ready.push(o);
  }
  return {
    check,
    toPay,
    preparing,
    ready,
    stuck: [...check, ...preparing, ...ready],
  };
}

function cancelUnpaidOnClose(d, shopId) {
  const toPay = closeBlockers(d, shopId).toPay;
  if (!toPay.length) return;
  const now = nowMs();
  for (const o of toPay) {
    const id = o.id;
    d.cols.orders[id] = {
      ...o,
      status: 'cancelled',
      cancelledBy: 'shop',
      cancelReason: 'The café closed before this was paid',
      cancelledAt: iso(now),
      expiresAt: null,
      _u: Math.max(now, Number(o._u ?? 0) + 1),
    };
  }
  touch(d, 'orders');
}

function nextOrderNo(d, shopId, session) {
  let max = 0;
  for (const o of Object.values(d.cols.orders ?? {})) {
    if (
      o.shopId === shopId &&
      Number(o.orderSession ?? 0) === session &&
      Number(o.orderNo ?? 0) > max
    ) {
      max = Number(o.orderNo);
    }
  }
  return max + 1;
}

function inLine(o) {
  return (
    !o.isDemo &&
    o.payment?.status === 'paid' &&
    ['placed', 'preparing'].includes(o.status ?? '')
  );
}

function lineTime(o) {
  const raw = o.payment?.receivedAt ?? o.createdAt ?? '';
  return parseTimeMs(raw);
}

function shopStats(d) {
  const out = {};
  const now = nowMs();
  for (const o of Object.values(d.cols.orders ?? {})) {
    if (!o.shopId || o.isDemo || /^DEMO-/.test(String(o.id ?? ''))) continue;
    const sid = String(o.shopId);
    if (!out[sid]) out[sid] = { active: 0, done: 0, rated: 0, avg: 0 };
    const r = out[sid];
    if (o.status === 'completed') r.done += 1;
    else if (o.status === 'preparing' || o.status === 'ready') r.active += 1;
    else if (o.status === 'placed') {
      const created = parseTimeMs(o.createdAt);
      if (now - created < 20 * 60 * 1000) r.active += 1;
    }
  }
  const sums = {};
  for (const v of Object.values(d.cols.reviews ?? {})) {
    if (!v.shopId || v.removedAt) continue;
    const sid = String(v.shopId);
    if (!out[sid]) out[sid] = { active: 0, done: 0, rated: 0, avg: 0 };
    out[sid].rated += 1;
    sums[sid] = (sums[sid] ?? 0) + Number(v.rating ?? 0);
  }
  for (const id of Object.keys(out)) {
    const r = out[id];
    r.avg = r.rated ? Math.round((sums[id] / r.rated) * 10) / 10 : 0;
  }
  return out;
}

function expiredOrders(d, now) {
  const out = [];
  for (const o of Object.values(d.cols.orders ?? {})) {
    if (o.isDemo || o.status !== 'placed') continue;
    const ps = o.payment?.status ?? null;
    if (ps !== 'unpaid' && ps !== 'rejected') continue;
    const exp = o.expiresAt ? parseTimeMs(o.expiresAt) : 0;
    if (!exp || now < exp) continue;
    out.push(o);
  }
  return out;
}

function needsExpire(d) {
  return expiredOrders(d, nowMs()).length > 0;
}

function expireUnpaid(d) {
  const now = nowMs();
  const list = expiredOrders(d, now);
  for (const o of list) {
    d.cols.orders[o.id] = {
      ...o,
      status: 'cancelled',
      cancelledBy: 'system',
      cancelReason: 'Not paid within 20 minutes',
      cancelledAt: iso(now),
      expiresAt: null,
      _u: Math.max(now, Number(o._u ?? 0) + 1),
    };
  }
  if (list.length) touch(d, 'orders');
}

function pendingAccountOwnsShop(d, shopId, deviceId) {
  for (const a of Object.values(d.cols.accounts ?? {})) {
    if (
      a.shopId === shopId &&
      a.status === 'pending' &&
      a._d === deviceId
    ) {
      return true;
    }
  }
  return false;
}

function applyOp(d, ctx, col, op, batch) {
  const id = String(op.id ?? '');
  if (id === '' || id.length > 90 || KT_BAD_KEYS[id]) return false;
  if (!d.cols[col] || typeof d.cols[col] !== 'object') return false;

  const store = d.cols[col];
  const admin = ctx.role === 'admin';
  const partner = ctx.role === 'partner';
  let existing = store[id] ?? null;

  if (op.del) {
    let ok = admin;
    if (!ok && existing) {
      if (col === 'orders') {
        ok = !!existing.isDemo && partner && existing.shopId === ctx.shopId;
      }
      if (col === 'patch.products') {
        ok = partner && productOwner(d, id) === ctx.shopId;
      }
      if (col === 'patch.removed') ok = partner;
    }
    if (ok && existing) {
      delete store[id];
      touch(d, col);
    }
    if (!op.set) return ok;
    existing = store[id] ?? null;
  }
  if (!op.set || typeof op.set !== 'object') return false;

  const set = clean(op.set);
  const now = nowMs();
  const write = (rec) => {
    rec._u = Math.max(now, Number((existing?._u ?? 0) + 1));
    store[id] = rec;
    touch(d, col);
    return true;
  };

  const base = loadShopsBase();

  switch (col) {
    case 'orders': {
      const customer = ctx.role === 'customer';

      if (customer && !existing) {
        if (/^DEMO-/.test(id)) return false;
        const cust = d.cols.customers[ctx.customerId] ?? null;
        if (!cust) return false;
        const shopId = String(set.shopId ?? '');
        if (!base.shopIds[shopId] && !d.cols['patch.shops'][shopId]) return false;
        if (!shopIsOpen(d, shopId)) return false;
        if (isShowcaseListing(d, shopId)) return false;
        const rawLines = Array.isArray(set.lines) ? set.lines : [];
        const lines = [];
        for (const l of rawLines.slice(0, 60)) {
          lines.push({
            productId: String(l.productId ?? '').slice(0, 60),
            name: String(l.name ?? '').slice(0, 80),
            image: String(l.image ?? '').slice(0, 300),
            size: String(l.size ?? '').slice(0, 30),
            unitPrice: Math.max(0, Number(l.unitPrice ?? 0)),
            qty: Math.min(99, Math.max(1, Math.round(Number(l.qty ?? 1)))),
          });
        }
        if (!lines.length) return false;
        let subtotal = 0;
        let itemCount = 0;
        for (const l of lines) {
          subtotal += l.unitPrice * l.qty;
          itemCount += l.qty;
        }
        const pc = set.payChoice && typeof set.payChoice === 'object' ? set.payChoice : {};
        const method = ['cash', 'card', 'ewallet'].includes(pc.method) ? pc.method : 'cash';
        const provider = method === 'ewallet' ? String(pc.provider ?? '').slice(0, 30) : '';
        const nowIso = iso(now);
        const patched = d.cols['patch.shops'][shopId] ?? {};
        const basePos = base.shopPos[shopId] ?? { lat: NaN, lng: NaN };
        const hasPatchPos =
          Number.isFinite(Number(patched.lat)) && Number.isFinite(Number(patched.lng));
        const km = distanceKm(
          cust.lat,
          cust.lng,
          hasPatchPos ? patched.lat : basePos.lat,
          hasPatchPos ? patched.lng : basePos.lng
        );
        const fullName = [
          cust.firstName ?? '',
          cust.mi ? `${cust.mi}.` : '',
          cust.lastName ?? '',
        ]
          .filter((x) => x !== '' && x != null)
          .join(' ')
          .trim();
        let code = String(set.code ?? '')
          .toUpperCase()
          .replace(/[^A-Z0-9]/g, '')
          .slice(0, 8);
        if (!code) code = id.slice(-4).toUpperCase();
        return write({
          id,
          code,
          shopId,
          shopName: String(set.shopName ?? base.shopName[shopId] ?? '').slice(0, 80),
          shopArea: String(set.shopArea ?? '').slice(0, 60),
          customerId: ctx.customerId,
          customerName: fullName,
          cust: {
            name: fullName,
            photo: cust.photo ?? '',
            phone: cust.phone ?? '',
            area: cust.area ?? '',
            distanceKm: km,
            loc: cust.locSource ?? '',
          },
          note: String(set.note ?? '').trim().slice(0, 160),
          lines,
          itemCount,
          subtotal,
          status: 'placed',
          createdAt: nowIso,
          expiresAt: iso(now + KT_PAY_WINDOW_MS),
          payChoice: { method, provider },
          payment: {
            method,
            provider,
            amountDue: subtotal,
            status: 'unpaid',
          },
          _d: ctx.deviceId,
        });
      }

      if (customer) {
        if (!existing || existing.customerId !== ctx.customerId) return false;
        const next = { ...existing };
        let changed = false;
        if (set.status === 'cancelled' && existing.status === 'placed') {
          next.status = 'cancelled';
          next.cancelledBy = 'customer';
          next.cancelledAt = iso(now);
          next.expiresAt = null;
          changed = true;
        }
        if (
          typeof set.arrivingAt === 'string' &&
          ['placed', 'preparing', 'ready'].includes(existing.status ?? '')
        ) {
          next.arrivingAt = set.arrivingAt.slice(0, 40);
          changed = true;
        }
        if (
          typeof set.proof === 'string' &&
          set.proof !== '' &&
          existing.status === 'placed'
        ) {
          const pay = existing.payment && typeof existing.payment === 'object' ? existing.payment : {};
          if (
            pay.method === 'ewallet' &&
            ['unpaid', 'rejected'].includes(pay.status ?? '')
          ) {
            const img = set.proof;
            if (!isHostedMedia(img)) return false;
            next.payment = {
              ...pay,
              status: 'review',
              proof: img,
              proofAt: iso(now),
              ref: String(set.proofRef ?? '').trim().slice(0, 40),
              rejectReason: '',
            };
            next.expiresAt = null;
            changed = true;
          }
        }
        return changed ? write(next) : false;
      }

      const shopMatch =
        partner &&
        (existing
          ? existing.shopId === ctx.shopId
          : set.shopId === ctx.shopId);
      if (!admin && !shopMatch) return false;
      if (partner) {
        delete set.orderNo;
        delete set.orderSession;
        delete set.source;
        delete set.waitNo;
        if (!existing) return false;
      }
      if (partner && existing) {
        delete set.customerId;
        delete set.cust;
        delete set.proof;
        delete set.proofRef;
        if (existing.customerId) delete set.customerName;
      }
      if (existing) delete set.shopId;

      if (existing && partner && Object.prototype.hasOwnProperty.call(set, 'payment')) {
        const p = set.payment && typeof set.payment === 'object' ? set.payment : {};
        const cur =
          existing.payment && typeof existing.payment === 'object' ? existing.payment : {};
        const nextPay = { ...cur };
        if (p.status === 'paid' || p.status === 'rejected') nextPay.status = p.status;
        if (p.status === 'paid') {
          nextPay.receivedAt = String(p.receivedAt ?? iso(now)).slice(0, 40);
          nextPay.rejectReason = '';
          if (!existing.orderNo && !existing.isDemo) {
            const session = shopSession(d, String(existing.shopId));
            set.orderSession = session;
            set.orderNo = nextOrderNo(d, String(existing.shopId), session);
          }
        }
        if (p.status === 'rejected') {
          nextPay.rejectReason = String(p.rejectReason ?? '').slice(0, 120);
          nextPay.rejectedAt = iso(now);
          set.expiresAt = iso(now + KT_PAY_WINDOW_MS);
        }
        for (const k of ['received', 'change', 'method', 'provider']) {
          if (Object.prototype.hasOwnProperty.call(p, k) && !cur.status) {
            nextPay[k] = p[k];
          }
        }
        set.payment = nextPay;
      }
      if (
        existing &&
        partner &&
        set.status != null &&
        set.status !== existing.status
      ) {
        const payNow = Object.prototype.hasOwnProperty.call(set, 'payment')
          ? set.payment
          : existing.payment;
        const ps = payNow && typeof payNow === 'object' ? payNow.status : null;
        if (['preparing', 'ready', 'completed'].includes(set.status) && ps && KT_UNPAID[ps]) {
          return false;
        }
      }
      if (
        existing &&
        set.status != null &&
        !statusMoveAllowed(String(existing.status), String(set.status))
      ) {
        return false;
      }
      if (!existing) {
        if (!set.shopId) return false;
        set._d = ctx.deviceId;
      }
      return write({
        ...(existing || { id }),
        ...set,
        id,
        _d: existing?._d ?? ctx.deviceId,
      });
    }

    case 'customers': {
      if (ctx.role !== 'customer' || id !== ctx.customerId || !existing) return false;
      const next = { ...existing };
      const str = (v, n) => String(v ?? '').trim().slice(0, n);
      if (Object.prototype.hasOwnProperty.call(set, 'firstName')) {
        const v = str(set.firstName, 40);
        if (!v) return false;
        next.firstName = v;
      }
      if (Object.prototype.hasOwnProperty.call(set, 'lastName')) {
        const v = str(set.lastName, 40);
        if (!v) return false;
        next.lastName = v;
      }
      if (Object.prototype.hasOwnProperty.call(set, 'mi')) {
        next.mi = str(set.mi, 1).toUpperCase().replace(/[^A-Z]/g, '');
      }
      if (Object.prototype.hasOwnProperty.call(set, 'phone')) {
        const v = str(set.phone, 20).replace(/\s+/g, '');
        if (v.replace(/\D/g, '').length < 10) return false;
        next.phone = v;
      }
      if (Object.prototype.hasOwnProperty.call(set, 'photo')) {
        next.photo = typeof set.photo === 'string' ? set.photo : '';
      }
      if (Object.prototype.hasOwnProperty.call(set, 'area')) next.area = str(set.area, 80);
      if (Object.prototype.hasOwnProperty.call(set, 'landmark')) {
        next.landmark = str(set.landmark, 120);
      }
      if (Object.prototype.hasOwnProperty.call(set, 'locSource')) {
        next.locSource = set.locSource === 'gps' ? 'gps' : 'manual';
      }
      if (Object.prototype.hasOwnProperty.call(set, 'lat') && Object.prototype.hasOwnProperty.call(set, 'lng')) {
        const lat = Number(set.lat);
        const lng = Number(set.lng);
        if (Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
          next.lat = lat;
          next.lng = lng;
          next.locAt = iso(now);
        }
      }
      return write(next);
    }

    case 'accounts': {
      const sid = norm(id);
      if (!existing) {
        if (!sid || sid.length < 3) return false;
        if (!/^s-/i.test(String(set.shopId ?? ''))) return false;
        const shopId = String(set.shopId);
        if (d.cols['patch.shops'][shopId] || base.shopIds[shopId]) return false;
        for (const a of Object.values(store)) {
          if (a.shopId === shopId) return false;
        }
        const pw = String(op.set?.password ?? '').trim();
        if (pw.length < 4) return false;
        setSecret(d, sid, pw);
        batch.newAccountShops[shopId] = true;
        return write({
          ...set,
          storeId: sid,
          shopId,
          status: 'pending',
          isDemo: false,
          _d: ctx.deviceId,
        });
      }
      const pw = String(op.set?.password ?? '').trim();
      if (pw !== '' && (admin || (partner && sid === ctx.storeId))) {
        if (existing.isDemo && !admin) return false;
        if (pw.length >= 4) setSecret(d, sid, pw);
      }
      if (partner && sid === ctx.storeId) {
        const allowed = [
          'ownerLastName',
          'ownerFirstName',
          'ownerMi',
          'ownerName',
          'phone',
          'shopName',
          'area',
          'address',
          'passwordChangedAt',
        ];
        const next = {};
        for (const k of allowed) {
          if (Object.prototype.hasOwnProperty.call(set, k)) next[k] = set[k];
        }
        return write({ ...existing, ...next });
      }
      if (admin) {
        delete set.storeId;
        delete set.shopId;
        return write({ ...existing, ...set });
      }
      return false;
    }

    case 'patch.shops': {
      const shopOk =
        admin ||
        (partner && id === ctx.shopId) ||
        (!existing && batch.newAccountShops[id]) ||
        (!existing && pendingAccountOwnsShop(d, id, ctx.deviceId));
      if (!shopOk) return false;
      delete set.id;
      delete set.sessionNo;
      if (!admin) delete set.listingOnly;
      if (admin && set.listingOnly === true) set.open = false;
      if (partner && typeof set.open === 'boolean') {
        const wasOpen = shopIsOpen(d, id);
        if (set.open === true && !wasOpen) {
          set.sessionNo = Number(existing?.sessionNo ?? 0) + 1;
        } else if (set.open === false && wasOpen) {
          if (closeBlockers(d, id).stuck.length) {
            delete set.open;
            touch(d, 'patch.shops');
            if (!Object.keys(set).length) return false;
          } else {
            cancelUnpaidOnClose(d, id);
          }
        }
      }
      return write({ ...(existing || {}), ...set, id });
    }

    case 'patch.products': {
      const shopId = String(
        existing?.shopId || productOwner(d, id) || set.shopId || ''
      );
      const ok =
        admin ||
        (partner && shopId === ctx.shopId) ||
        (!existing && pendingAccountOwnsShop(d, shopId, ctx.deviceId));
      if (!ok) return false;
      if (!admin && set.shopId && set.shopId !== shopId) return false;
      return write({
        ...(existing || {}),
        ...set,
        id,
        shopId: shopId || set.shopId || '',
      });
    }

    case 'patch.removed': {
      if (!(admin || (partner && productOwner(d, id) === ctx.shopId))) return false;
      return write({ id });
    }

    case 'messages': {
      if (admin) return write({ ...(existing || { id }), ...set, id });
      if (
        partner &&
        existing &&
        existing.shopId === ctx.shopId &&
        Object.prototype.hasOwnProperty.call(set, 'readAt')
      ) {
        return write({
          ...existing,
          readAt: existing.readAt ?? set.readAt,
        });
      }
      return false;
    }

    case 'activity': {
      if (!admin) return false;
      return write({ ...(existing || { id }), ...set, id });
    }

    case 'recovery': {
      if (!admin) return false;
      if (!existing) return false;
      return write({ ...existing, ...set });
    }

    case 'reviews': {
      if (existing && admin) {
        const next = { ...existing };
        if (Object.prototype.hasOwnProperty.call(set, 'removedAt')) {
          next.removedAt = set.removedAt || null;
        }
        if (Object.prototype.hasOwnProperty.call(set, 'deleteRequest')) {
          next.deleteRequest = set.deleteRequest || null;
        }
        return write(next);
      }
      if (
        existing &&
        partner &&
        existing.shopId === ctx.shopId &&
        Object.prototype.hasOwnProperty.call(set, 'deleteRequest')
      ) {
        if (existing.removedAt) return false;
        if (existing.deleteRequest?.status === 'pending') return false;
        const dr = set.deleteRequest && typeof set.deleteRequest === 'object' ? set.deleteRequest : {};
        return write({
          ...existing,
          deleteRequest: {
            status: 'pending',
            at: String(dr.at ?? iso()),
            reason: String(dr.reason ?? '').slice(0, 200),
          },
        });
      }
      if (ctx.role !== 'customer') return false;
      const order = d.cols.orders[id];
      if (
        !order ||
        order.customerId !== ctx.customerId ||
        order.status !== 'completed'
      ) {
        return false;
      }
      if (existing && existing.customerId !== ctx.customerId) return false;
      const rating = Math.min(5, Math.max(1, Math.round(Number(set.rating ?? 0))));
      if (!rating) return false;
      const rec = {
        rating,
        text: String(set.text ?? '').slice(0, 240),
        at: set.at ?? iso(),
        shopId: order.shopId,
        shopName: order.shopName ?? null,
        customerId: ctx.customerId,
        _d: ctx.deviceId,
      };
      if (existing?.deleteRequest) rec.deleteRequest = existing.deleteRequest;
      if (existing?.removedAt) rec.removedAt = existing.removedAt;
      return write(rec);
    }

    default:
      return false;
  }
}

function syncRun(headers, body) {
  const d = getDb();
  d.forced = [];
  const id = identify(normHeaders(headers));
  const ctx = id.ctx;
  const invalid = id.invalid;
  if (!ctx.deviceId) {
    return () => ({ status: 400, json: { error: 'device' } });
  }
  expireUnpaid(d);
  const batch = { newAccountShops: {} };
  const accepted = {};

  const order = ['accounts', ...KT_COLS.filter((c) => c !== 'accounts')];
  for (const col of order) {
    const list = body.ops?.[col];
    if (!Array.isArray(list)) continue;
    accepted[col] = 0;
    for (const op of list.slice(0, 2000)) {
      try {
        if (op && typeof op === 'object' && applyOp(d, ctx, col, op, batch)) {
          accepted[col] += 1;
        }
      } catch (_) {
        /* skip */
      }
    }
  }

  return () => {
    const cols = {};
    const since = body.since && typeof body.since === 'object' ? body.since : {};
    const { loadStore } = require('./store');
    const epoch = loadStore().epoch;
    const epochChanged = body.epoch != null && Number(body.epoch) !== Number(epoch);
    const forced = d.forced && typeof d.forced === 'object' ? d.forced : {};
    for (const col of KT_COLS) {
      const rev = Number(d.colRev[col] ?? 1);
      const touchedByMe = (accepted[col] ?? 0) > 0 || forced[col];
      if (epochChanged || touchedByMe || rev > Number(since[col] ?? 0)) {
        cols[col] = { rev, full: viewCol(d, col, ctx) };
      }
    }
    return {
      status: 200,
      json: {
        ok: true,
        epoch,
        cols,
        stats: shopStats(d),
        role: ctx.role,
        invalid,
        accepted,
        now: nowMs(),
      },
    };
  };
}

function queueRun(headers, orderId) {
  const d = getDb();
  expireUnpaid(d);
  const id = identify(normHeaders(headers));
  const ctx = id.ctx;
  if (id.invalid || ctx.role !== 'customer') {
    return { status: 401, json: { ok: false, error: 'Sign in first.' } };
  }
  const o = d.cols.orders[orderId];
  if (!o || o.customerId !== ctx.customerId) {
    return { status: 404, json: { ok: false, error: 'Order not found.' } };
  }
  const line = [];
  for (const x of Object.values(d.cols.orders)) {
    if (
      x.shopId === o.shopId &&
      Number(x.orderSession ?? 0) === Number(o.orderSession ?? 0) &&
      inLine(x)
    ) {
      line.push(x);
    }
  }
  line.sort((a, b) => {
    const ta = lineTime(a);
    const tb = lineTime(b);
    if (ta !== tb) return ta - tb;
    return String(a.id) < String(b.id) ? -1 : 1;
  });
  let idx = -1;
  for (let i = 0; i < line.length; i++) {
    if (line[i].id === o.id) {
      idx = i;
      break;
    }
  }
  return {
    status: 200,
    json: {
      ok: true,
      orderNo: Number(o.orderNo ?? 0),
      inLine: idx >= 0,
      ahead: idx >= 0 ? idx : 0,
      total: line.length,
    },
  };
}

function walkinRun(headers, body) {
  const d = getDb();
  const id = identify(normHeaders(headers));
  const ctx = id.ctx;
  const fail = (error, code = '', status = 400) => ({
    status,
    json: { ok: false, error, code },
  });
  if (id.invalid || ctx.role !== 'partner' || !ctx.shopId) {
    return fail('Sign in to your café first.', 'AUTH', 401);
  }
  const shopId = ctx.shopId;
  if (!shopIsOpen(d, shopId)) {
    return fail('Open the café first to add a walk-in.', 'CLOSED', 409);
  }

  const rawLines = Array.isArray(body.lines) ? body.lines : [];
  const lines = [];
  for (const l of rawLines.slice(0, 60)) {
    lines.push({
      productId: String(l.productId ?? '').slice(0, 60),
      name: String(l.name ?? '').slice(0, 80),
      image: String(l.image ?? '').slice(0, 300),
      size: String(l.size ?? '').slice(0, 30),
      unitPrice: Math.max(0, Number(l.unitPrice ?? 0)),
      qty: Math.min(99, Math.max(1, Math.round(Number(l.qty ?? 1)))),
    });
  }
  if (!lines.length) return fail('Add at least one item.');
  for (const l of lines) {
    if (l.name === '') return fail('An item is missing its name.');
    if (l.productId !== '' && productOwner(d, l.productId) !== shopId) {
      return fail('An item does not belong to this café.');
    }
  }

  let subtotal = 0;
  let itemCount = 0;
  for (const l of lines) {
    subtotal += l.unitPrice * l.qty;
    itemCount += l.qty;
  }
  subtotal = Math.round(subtotal);
  const p = body.payment && typeof body.payment === 'object' ? body.payment : {};
  let payment;
  if (p.method === 'cash') {
    const received = Math.round(Number(p.received ?? 0));
    if (!received) return fail('Enter the amount received.');
    if (received < subtotal) {
      return fail(`Short by ₱${(subtotal - received).toLocaleString('en-US')}.`);
    }
    payment = {
      method: 'cash',
      provider: '',
      amountDue: subtotal,
      received,
      change: received - subtotal,
    };
  } else if (p.method === 'card') {
    payment = {
      method: 'card',
      provider: '',
      amountDue: subtotal,
      received: subtotal,
      change: 0,
    };
  } else if (p.method === 'ewallet') {
    const provider = String(p.provider ?? '').trim().slice(0, 30);
    if (!provider) return fail('Pick the e-wallet.');
    payment = {
      method: 'ewallet',
      provider,
      amountDue: subtotal,
      received: subtotal,
      change: 0,
    };
  } else {
    return fail('Choose Cash, Card or E-wallet.');
  }

  const now = nowMs();
  const nowIso = iso(now);
  payment = { ...payment, status: 'paid', receivedAt: nowIso };

  const base = loadShopsBase();
  let oid;
  do {
    oid = randomCode(10);
  } while (d.cols.orders[oid]);

  const taken = {};
  for (const o of Object.values(d.cols.orders)) {
    if (
      o.shopId === shopId &&
      ['placed', 'preparing', 'ready'].includes(o.status ?? '')
    ) {
      taken[String(o.code ?? '')] = true;
    }
  }
  let code;
  do {
    code = randomCode(4);
  } while (taken[code]);

  const session = shopSession(d, shopId);
  const order = {
    id: oid,
    code,
    shopId,
    shopName: String(body.shopName ?? base.shopName[shopId] ?? '').slice(0, 80),
    shopArea: String(body.shopArea ?? '').slice(0, 60),
    customerName:
      String(body.customerName ?? 'Walk-in').trim().slice(0, 40) || 'Walk-in',
    note: String(body.note ?? '').trim().slice(0, 160),
    source: 'counter',
    orderSession: session,
    orderNo: nextOrderNo(d, shopId, session),
    payment,
    lines,
    itemCount,
    subtotal,
    status: 'preparing',
    createdAt: nowIso,
    expiresAt: null,
    _d: ctx.deviceId,
    _u: now,
  };
  d.cols.orders[oid] = order;
  touch(d, 'orders');
  return { status: 200, json: { ok: true, order } };
}

module.exports = {
  KT_RECOVERY_TTL_MS,
  KT_PAY_WINDOW_MS,
  KT_RANK,
  KT_UNPAID,
  isHostedMedia,
  productOwner,
  minimalAccount,
  viewCol,
  statusMoveAllowed,
  shopSession,
  isShowcaseListing,
  shopIsOpen,
  isSample,
  closeBlockers,
  cancelUnpaidOnClose,
  nextOrderNo,
  inLine,
  lineTime,
  shopStats,
  expiredOrders,
  needsExpire,
  expireUnpaid,
  applyOp,
  syncRun,
  queueRun,
  walkinRun,
};