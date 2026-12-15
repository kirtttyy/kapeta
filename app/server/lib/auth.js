'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const {
  getDb,
  withWrite,
  touch,
  persist,
} = require('./store');
const { setSecret, checkSecret } = require('./password');
const {
  nowMs,
  iso,
  norm,
  rid,
  normHeaders,
} = require('./util');
const { verifyGoogleIdToken, googleClientId } = require('./google');
const KT_RECOVERY_TTL_MS = 15 * 60 * 1000;

const DATA_IMAGE =
  /^data:image\/(png|jpe?g|webp|gif);base64,([A-Za-z0-9+/=]+)$/;
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

function loadEnvFile() {
  const file = path.join(__dirname, '..', '..', '.env');
  if (!fs.existsSync(file)) return;
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const t = line.trim();
    if (!t || t.startsWith('#') || !t.includes('=')) continue;
    const eq = t.indexOf('=');
    const name = t.slice(0, eq).trim();
    let value = t.slice(eq + 1).trim();
    if (
      value.length >= 2 &&
      ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'")))
    ) {
      value = value.slice(1, -1);
    }
    if (name && process.env[name] === undefined) process.env[name] = value;
  }
}

function getConfig() {
  loadEnvFile();
  return {
    admin_user: String(process.env.ADMIN_USER || 'ADMIN').toUpperCase(),
    admin_pass: process.env.ADMIN_PASS || '',
    require_admin_pass: process.env.KT_REQUIRE_ADMIN_PASS !== '',
    upload_dir: process.env.UPLOAD_DIR || '',
  };
}

function uploadsDir() {
  const cfg = getConfig();
  if (cfg.upload_dir) return path.resolve(cfg.upload_dir);
  return path.join(__dirname, '..', '..', 'public', 'uploads');
}

function uploadOne(v) {
  if (typeof v !== 'string' || !DATA_IMAGE.test(v)) return v;
  const m = v.match(DATA_IMAGE);
  try {
    const buf = Buffer.from(m[2], 'base64');
    if (!buf.length || buf.length > MAX_IMAGE_BYTES) return v;
    const extMap = { png: 'png', jpg: 'jpg', jpeg: 'jpg', webp: 'webp', gif: 'gif' };
    const ext = extMap[m[1].toLowerCase()] || 'jpg';
    const id = crypto.randomBytes(16).toString('hex');
    const sub = path.join(uploadsDir(), 'kapeta');
    if (!fs.existsSync(sub)) fs.mkdirSync(sub, { recursive: true });
    fs.writeFileSync(path.join(sub, `${id}.${ext}`), buf);
    return `/uploads/kapeta/${id}.${ext}`;
  } catch (_) {
    return v;
  }
}

function authRun(headers, body) {
  const d = getDb();
  const h = normHeaders(headers);
  const deviceId = String(h['x-kt-device'] ?? body.deviceId ?? '').slice(0, 60);
  if (!deviceId) {
    return { status: 400, json: { error: 'Device missing.' } };
  }
  const action = String(body.action ?? '');
  const fail = (error, code = '', status = 400) => ({
    status,
    json: { ok: false, error, code },
  });
  const hasPassword = (c) => Object.prototype.hasOwnProperty.call(d.secrets, `c:${c.id}`);

  if (action === 'login') {
    const storeId = norm(body.storeId ?? '');
    const acc = d.cols.accounts[storeId];
    if (!acc) return fail('Store ID not found.', 'NOT_FOUND');
    const pw = String(body.password ?? '').trim();
    if (!checkSecret(d, storeId, pw)) {
      return fail('Incorrect password.', 'BAD_PASSWORD', 401);
    }
    const status = acc.isDemo ? 'approved' : acc.status ?? 'approved';
    if (status === 'pending') {
      return {
        status: 403,
        json: {
          ok: false,
          error: 'Waiting for admin approval.',
          code: 'PENDING',
          storeId,
        },
      };
    }
    if (status === 'rejected') {
      return fail('This shop was not approved. Contact admin.', 'REJECTED', 403);
    }
    const cur = d.sessions[storeId];
    if (cur && cur.deviceId !== deviceId && !body.force) {
      return {
        status: 409,
        json: {
          ok: false,
          error: 'Already signed in on another device. Log out there first.',
          code: 'DEVICE_BUSY',
          storeId,
        },
      };
    }
    if (cur) delete d.tokens[cur.token];
    const token = rid();
    d.tokens[token] = {
      role: 'partner',
      storeId,
      shopId: acc.shopId,
      deviceId,
      at: nowMs(),
    };
    d.sessions[storeId] = { token, deviceId, at: nowMs() };
    persist();
    return {
      status: 200,
      json: {
        ok: true,
        token,
        role: 'partner',
        storeId,
        shopId: acc.shopId,
      },
    };
  }

  if (action === 'admin-login') {
    const cfg = getConfig();
    const u = cfg.admin_user;
    const configured = String(cfg.admin_pass).trim();
    if (configured === '' && cfg.require_admin_pass) {
      return fail('Admin login is not set up on this server.', 'NOT_CONFIGURED', 503);
    }
    const p = configured;
    if (p === '') {
      return fail('Admin password is not set on the server.', 'ADMIN_PASS', 503);
    }
    if (
      String(body.user ?? '').trim().toUpperCase() !== u ||
      String(body.password ?? '').trim() !== p
    ) {
      return fail('Wrong admin ID or password.', 'BAD_PASSWORD', 401);
    }
    const token = rid();
    d.tokens[token] = {
      role: 'admin',
      storeId: '',
      shopId: '',
      deviceId,
      at: nowMs(),
    };
    persist();
    return { status: 200, json: { ok: true, token, role: 'admin' } };
  }

  if (action === 'logout') {
    const token = String(h['x-kt-token'] ?? '');
    const t = d.tokens[token];
    if (t) {
      delete d.tokens[token];
      if (t.role === 'partner' && d.sessions[t.storeId]?.token === token) {
        delete d.sessions[t.storeId];
      }
      persist();
    }
    return { status: 200, json: { ok: true } };
  }

  if (action === 'recover-start') {
    const storeId = norm(body.storeId ?? '');
    const acc = d.cols.accounts[storeId];
    if (!acc) return fail('Store ID not found.', 'NOT_FOUND');
    if (acc.isDemo) {
      return fail(
        'The shared demo account has no recovery. Use the password shown on the login page.',
        'DEMO'
      );
    }
    const now = nowMs();
    const live = [];
    for (const r of Object.values(d.cols.recovery ?? {})) {
      const exp = r.expiresAt ? parseTimeMs(r.expiresAt) : 0;
      if (
        r.storeId !== storeId &&
        ['pending', 'approved'].includes(r.status ?? '') &&
        now < exp
      ) {
        live.push(r);
      }
    }
    for (const ridKey of Object.keys(d.cols.recovery ?? {})) {
      if (d.cols.recovery[ridKey].storeId === storeId) {
        delete d.cols.recovery[ridKey];
      }
    }
    const taken = {};
    for (const r of live) taken[String(r.number ?? '')] = true;
    let number;
    do {
      number = String(crypto.randomInt(0, 10000)).padStart(4, '0');
    } while (taken[number]);
    const req = {
      id: `rec-${now.toString(36)}-${number}`,
      storeId,
      shopId: acc.shopId,
      number,
      status: 'pending',
      createdAt: iso(now),
      expiresAt: iso(now + KT_RECOVERY_TTL_MS),
      _d: deviceId,
      _u: now,
    };
    d.cols.recovery[req.id] = req;
    touch(d, 'recovery');
    return { status: 200, json: { ok: true, request: req } };
  }

  if (action === 'recover-finish') {
    const req = d.cols.recovery[String(body.requestId ?? '')];
    if (!req || req._d !== deviceId) {
      return fail('Recovery request not found.', 'NOT_FOUND');
    }
    const exp = req.expiresAt ? parseTimeMs(req.expiresAt) : 0;
    if (req.status !== 'approved' || nowMs() >= exp) {
      return fail('Recovery is not approved yet.', 'NOT_APPROVED');
    }
    const pw = String(body.newPassword ?? '').trim();
    if (pw.length < 4) return fail('New password must be at least 4 characters.');
    const acc = d.cols.accounts[req.storeId];
    if (!acc) return fail('Store ID not found.', 'NOT_FOUND');
    setSecret(d, req.storeId, pw);
    const s = d.sessions[req.storeId];
    if (s) {
      delete d.tokens[s.token];
      delete d.sessions[req.storeId];
    }
    req.status = 'used';
    req.usedAt = iso();
    req._u = nowMs();
    d.cols.recovery[req.id] = req;
    touch(d, 'recovery');
    d.cols.accounts[req.storeId] = {
      ...acc,
      passwordChangedAt: req.usedAt,
      _u: nowMs(),
    };
    touch(d, 'accounts');
    const aid = `act-${nowMs().toString(36)}`;
    d.cols.activity[aid] = {
      id: aid,
      type: 'recovery',
      text: `Password reset completed for ${acc.shopName ?? req.storeId}`,
      storeId: req.storeId,
      shopId: acc.shopId,
      createdAt: iso(),
      _u: nowMs(),
    };
    touch(d, 'activity');
    return { status: 200, json: { ok: true } };
  }

  if (action === 'c-register') {
    const str = (v, n) => String(v ?? '').trim().slice(0, n);
    const google = body._google || null;
    let email = str(body.email, 120).toLowerCase();
    const pw = String(body.password ?? '');
    const firstName = str(body.firstName, 40);
    const lastName = str(body.lastName, 40);
    const mi = str(body.mi, 1).toUpperCase().replace(/[^A-Z]/g, '');
    const phone = str(body.phone, 20).replace(/\s+/g, '');
    if (google) {
      if (email && email !== google.email) {
        return fail('Email must match your Google account.', 'EMAIL');
      }
      email = google.email;
    }
    if (!firstName || !lastName) return fail('Enter your first and last name.', 'NAME');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return fail('Enter a valid email.', 'EMAIL');
    }
    if (!google && pw.length < 6) {
      return fail('Password must be at least 6 characters.', 'PASSWORD');
    }
    if (phone.replace(/\D/g, '').length < 10) {
      return fail('Enter your contact number (at least 10 digits).', 'PHONE');
    }
    const lat = Number(body.lat ?? NaN);
    const lng = Number(body.lng ?? NaN);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      return fail('We need your location so cafés know you are nearby.', 'LOCATION');
    }
    const digits = phone.replace(/\D/g, '').slice(-10);
    for (const c of Object.values(d.cols.customers ?? {})) {
      if (c.email === email) {
        return fail('This email already has an account. Log in instead.', 'EMAIL_TAKEN', 409);
      }
      if (google && c.googleSub && c.googleSub === google.sub) {
        return fail('This Google account already has a KapeTa account. Log in instead.', 'EMAIL_TAKEN', 409);
      }
      if (c.phone && c.phone.replace(/\D/g, '').slice(-10) === digits) {
        return fail('This contact number already has an account.', 'PHONE_TAKEN', 409);
      }
    }
    const cid = `c-${crypto.randomBytes(6).toString('hex')}`;
    const now = nowMs();
    let photo = typeof body.photo === 'string' ? body.photo : '';
    if (!photo && google && google.picture) photo = google.picture;
    const rec = {
      id: cid,
      email,
      phone,
      firstName,
      lastName,
      mi,
      photo,
      lat,
      lng,
      area: str(body.area, 80),
      landmark: str(body.landmark, 120),
      locSource: body.locSource === 'gps' ? 'gps' : 'manual',
      locAt: iso(now),
      provider: google ? 'google' : 'password',
      googleSub: google ? google.sub : '',
      createdAt: iso(now),
      _u: now,
    };
    d.cols.customers[cid] = rec;
    if (google) {
      // Random secret so password-login is off until they set one; Google login uses c-google.
      setSecret(d, `c:${cid}`, crypto.randomBytes(24).toString('hex'));
    } else {
      setSecret(d, `c:${cid}`, pw);
    }
    touch(d, 'customers');
    const token = rid();
    d.tokens[token] = {
      role: 'customer',
      storeId: '',
      shopId: '',
      deviceId,
      at: now,
      customerId: cid,
    };
    persist();
    return {
      status: 200,
      json: {
        ok: true,
        token,
        role: 'customer',
        customerId: cid,
        customer: rec,
      },
    };
  }

  if (action === 'c-login') {
    const who = String(body.email ?? '').trim().toLowerCase();
    const digits = who.replace(/\D/g, '').slice(-10);
    let found = null;
    for (const c of Object.values(d.cols.customers ?? {})) {
      if (
        c.email === who ||
        (digits.length >= 10 &&
          c.phone &&
          c.phone.replace(/\D/g, '').slice(-10) === digits)
      ) {
        found = c;
        break;
      }
    }
    if (!found) return fail('No account with that email or number.', 'NOT_FOUND', 404);
    const pw = String(body.password ?? '');
    if (!hasPassword(found) || !checkSecret(d, `c:${found.id}`, pw)) {
      return fail('Incorrect password.', 'BAD_PASSWORD', 401);
    }
    const token = rid();
    d.tokens[token] = {
      role: 'customer',
      storeId: '',
      shopId: '',
      deviceId,
      at: nowMs(),
      customerId: found.id,
    };
    persist();
    return {
      status: 200,
      json: {
        ok: true,
        token,
        role: 'customer',
        customerId: found.id,
        customer: found,
      },
    };
  }

  if (action === 'c-google') {
    const google = body._google;
    if (!google || !google.sub || !google.email) {
      return fail(
        googleClientId()
          ? 'Google sign-in failed. Try again.'
          : 'Google sign-in is not configured yet. Add GOOGLE_CLIENT_ID in .env.',
        'NO_GOOGLE',
        400
      );
    }
    let found = null;
    for (const c of Object.values(d.cols.customers ?? {})) {
      if (c.googleSub && c.googleSub === google.sub) {
        found = c;
        break;
      }
    }
    if (!found) {
      for (const c of Object.values(d.cols.customers ?? {})) {
        if ((c.email || '').toLowerCase() === google.email) {
          found = c;
          break;
        }
      }
    }
    if (!found) {
      return {
        status: 404,
        json: {
          ok: false,
          error: 'No KapeTa account for this Google email yet. Create one to continue.',
          code: 'NEED_SIGNUP',
          email: google.email,
          firstName: google.givenName || '',
          lastName: google.familyName || '',
          picture: google.picture || '',
        },
      };
    }
    // Link Google to existing email/password account on first Google login.
    if (!found.googleSub || found.googleSub !== google.sub) {
      found = {
        ...found,
        googleSub: google.sub,
        provider: found.provider === 'password' ? 'password+google' : found.provider || 'google',
        _u: nowMs(),
      };
      if (!found.photo && google.picture) found.photo = google.picture;
      d.cols.customers[found.id] = found;
      touch(d, 'customers');
    }
    const token = rid();
    d.tokens[token] = {
      role: 'customer',
      storeId: '',
      shopId: '',
      deviceId,
      at: nowMs(),
      customerId: found.id,
    };
    persist();
    return {
      status: 200,
      json: {
        ok: true,
        token,
        role: 'customer',
        customerId: found.id,
        customer: found,
      },
    };
  }

  if (action === 'c-password') {
    const t = d.tokens[String(h['x-kt-token'] ?? '')];
    if (!t || t.role !== 'customer' || !t.customerId) {
      return fail('Log in first.', 'AUTH', 401);
    }
    const me = d.cols.customers[t.customerId];
    if (!me) return fail('Log in first.', 'AUTH', 401);
    if (!hasPassword(me) || !checkSecret(d, `c:${t.customerId}`, String(body.password ?? ''))) {
      return fail('Current password is not right.', 'BAD_PASSWORD', 401);
    }
    const next = String(body.newPassword ?? '');
    if (next.length < 6) return fail('New password must be at least 6 characters.', 'PASSWORD');
    setSecret(d, `c:${t.customerId}`, next);
    persist();
    return { status: 200, json: { ok: true } };
  }

  if (action === 'c-delete') {
    const tok = String(h['x-kt-token'] ?? '');
    const t = d.tokens[tok];
    if (!t || t.role !== 'customer' || !t.customerId) {
      return fail('Log in first.', 'AUTH', 401);
    }
    const me = d.cols.customers[t.customerId];
    if (!me) return fail('Log in first.', 'AUTH', 401);
    if (!hasPassword(me) || !checkSecret(d, `c:${t.customerId}`, String(body.password ?? ''))) {
      return fail('Password is not right.', 'BAD_PASSWORD', 401);
    }
    for (const [k, v] of Object.entries(d.tokens)) {
      if (v.customerId === t.customerId) delete d.tokens[k];
    }
    delete d.secrets[`c:${t.customerId}`];
    delete d.cols.customers[t.customerId];
    touch(d, 'customers');
    persist();
    return { status: 200, json: { ok: true } };
  }

  return fail('Unknown action.');
}

function parseTimeMs(raw) {
  if (!raw) return 0;
  const t = Date.parse(String(raw));
  return Number.isFinite(t) ? t : 0;
}

async function handleAuth(headers, body) {
  const b = body && typeof body === 'object' ? { ...body } : {};
  if (typeof b.photo === 'string' && b.photo.startsWith('data:image/')) {
    b.photo = uploadOne(b.photo);
  }
  const action = String(b.action || '');
  const rawGoogle = b.credential || b.googleCredential || '';
  if (action === 'c-google' || (action === 'c-register' && rawGoogle)) {
    try {
      b._google = await verifyGoogleIdToken(rawGoogle);
    } catch (e) {
      return {
        status: 400,
        json: {
          ok: false,
          error: e.message || 'Google sign-in failed.',
          code: e.code || 'BAD_GOOGLE',
        },
      };
    }
  }
  return withWrite(() => {
    const r = authRun(headers, b);
    return () => r;
  });
}

module.exports = {
  getConfig,
  uploadOne,
  authRun,
  handleAuth,
};