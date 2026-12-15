'use strict';

const fs = require('fs');
const path = require('path');

const KT_COLS = [
  'orders',
  'customers',
  'accounts',
  'patch.shops',
  'patch.products',
  'patch.removed',
  'recovery',
  'activity',
  'messages',
  'reviews',
];

const STORE_PATH = path.join(__dirname, '..', '..', 'data', 'express-store.json');

let cache = null;
let shopsBase = null;

function freshCache() {
  return {
    d: emptyDb(),
    rev: 1,
    epoch: 1,
    loaded: false,
    checkedAt: 0,
  };
}

function emptyDb() {
  const cols = {};
  const colRev = {};
  for (const c of KT_COLS) {
    cols[c] = {};
    colRev[c] = 1;
  }
  return {
    rev: 1,
    colRev,
    cols,
    secrets: {},
    tokens: {},
    sessions: {},
    forced: null,
  };
}

function touch(d, col) {
  if (!d.forced || typeof d.forced !== 'object') d.forced = {};
  d.forced[col] = true;
}

function forcedHas(d, col) {
  const f = d.forced;
  if (f == null) return false;
  return Object.prototype.hasOwnProperty.call(f, col);
}

function loadStore() {
  if (cache && cache.loaded) return cache;
  cache = freshCache();
  const file = STORE_PATH;
  if (fs.existsSync(file)) {
    try {
      const raw = fs.readFileSync(file, 'utf8');
      if (raw.trim()) {
        const payload = JSON.parse(raw);
        if (payload && payload.d && typeof payload.d === 'object') {
          const d = payload.d;
          cache.d = {
            rev: Number(d.rev ?? payload.rev ?? 1),
            colRev:
              d.colRev && typeof d.colRev === 'object' && !Array.isArray(d.colRev)
                ? { ...d.colRev }
                : {},
            cols: typeof d.cols === 'object' && d.cols ? d.cols : {},
            secrets: d.secrets && typeof d.secrets === 'object' ? d.secrets : {},
            tokens: d.tokens && typeof d.tokens === 'object' ? d.tokens : {},
            sessions: d.sessions && typeof d.sessions === 'object' ? d.sessions : {},
            forced: [],
          };
          for (const col of KT_COLS) {
            if (!cache.d.cols[col] || typeof cache.d.cols[col] !== 'object') {
              cache.d.cols[col] = {};
            }
            if (cache.d.colRev[col] == null) cache.d.colRev[col] = 1;
          }
          cache.rev = Number(payload.rev ?? cache.d.rev ?? 1);
          cache.epoch = Number(payload.epoch ?? 1);
          cache.d.rev = cache.rev;
          const topColRev = payload.colRev;
          if (topColRev && typeof topColRev === 'object') {
            for (const col of Object.keys(topColRev)) {
              cache.d.colRev[col] = Number(topColRev[col]);
            }
          }
        }
      }
    } catch (_) {
      /* keep empty */
    }
  }
  cache.loaded = true;
  cache.checkedAt = Date.now();
  return cache;
}

function saveStore() {
  const c = loadStore();
  if (!c.loaded) return;
  const dir = path.dirname(STORE_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const payload = {
    rev: Number(c.rev ?? 1),
    epoch: Number(c.epoch ?? 1),
    colRev: { ...c.d.colRev },
    d: {
      rev: Number(c.d.rev ?? c.rev ?? 1),
      colRev: { ...c.d.colRev },
      cols: c.d.cols,
      secrets: c.d.secrets,
      tokens: c.d.tokens,
      sessions: c.d.sessions,
    },
    savedAt: Date.now(),
  };
  const json = JSON.stringify(payload);
  const tmp = STORE_PATH + '.tmp';
  fs.writeFileSync(tmp, json, 'utf8');
  fs.renameSync(tmp, STORE_PATH);
}

function bumpRevisionAfterWrite(c) {
  c.rev = Number(c.rev) + 1;
  c.d.rev = c.rev;
  for (const col of Object.keys(c.d.cols)) {
    c.d.colRev[col] = c.rev;
  }
  c.checkedAt = Date.now();
}

/**
 * @param {(db: object) => (() => any) | any} fn
 */
function withWrite(fn) {
  const c = loadStore();
  c.d.forced = [];
  const done = fn(c.d);
  bumpRevisionAfterWrite(c);
  saveStore();
  return typeof done === 'function' ? done() : done;
}

/**
 * @param {(db: object) => any} fn
 */
function withRead(fn) {
  const c = loadStore();
  return fn(c.d);
}

function getDb() {
  return loadStore().d;
}

function getEpoch() {
  return loadStore().epoch;
}

function bumpEpoch() {
  const c = loadStore();
  c.epoch = Number(c.epoch) + 1;
  saveStore();
  return c.epoch;
}

function loadShopsBase() {
  if (shopsBase) return shopsBase;
  const paths = [
    path.join(__dirname, '..', '..', 'data', 'shops.json'),
    path.join(__dirname, '..', '..', 'public', 'data', 'shops.json'),
    path.join(__dirname, '..', '..', '..', 'lib', 'kapeta', 'shops.json'),
  ];
  let data = { shops: [], products: [] };
  for (const p of paths) {
    if (fs.existsSync(p)) {
      try {
        const j = JSON.parse(fs.readFileSync(p, 'utf8'));
        if (j && typeof j === 'object') {
          data = j;
          break;
        }
      } catch (_) {
        /* next */
      }
    }
  }
  const shopIds = {};
  const productShop = {};
  const shopName = {};
  const shopPos = {};
  const shopOpen = {};
  for (const s of data.shops ?? []) {
    const id = String(s.id ?? '');
    if (!id) continue;
    shopIds[id] = true;
    shopName[id] = String(s.name ?? '');
    shopPos[id] = { lat: Number(s.lat ?? NaN), lng: Number(s.lng ?? NaN) };
    shopOpen[id] = s.open === true;
  }
  for (const p of data.products ?? []) {
    const id = String(p.id ?? '');
    if (id) productShop[id] = String(p.shopId ?? '');
  }
  shopsBase = {
    raw: data,
    shopIds,
    productShop,
    shopName,
    shopPos,
    shopOpen,
  };
  return shopsBase;
}

/** @param {Record<string, string>} headers */
function identify(headers) {
  const d = getDb();
  const h = headers;
  const deviceId = String(h['x-kt-device'] ?? '').slice(0, 60);
  const token = String(h['x-kt-token'] ?? '');
  const ctx = {
    role: 'guest',
    deviceId,
    storeId: '',
    shopId: '',
    customerId: '',
  };
  if (token === '') return { ctx, invalid: false };
  const t = d.tokens[token];
  if (!t) return { ctx, invalid: true };
  if (t.role === 'partner') {
    const s = d.sessions[t.storeId ?? ''];
    if (!s || s.token !== token) return { ctx, invalid: true };
  }
  if (t.role === 'customer' && !d.cols.customers[t.customerId ?? '']) {
    return { ctx, invalid: true };
  }
  return {
    ctx: {
      role: t.role,
      deviceId,
      storeId: String(t.storeId ?? ''),
      shopId: String(t.shopId ?? ''),
      customerId: String(t.customerId ?? ''),
    },
    invalid: false,
  };
}

function persist() {
  saveStore();
}

module.exports = {
  KT_COLS,
  STORE_PATH,
  emptyDb,
  loadStore,
  saveStore,
  withWrite,
  withRead,
  getDb,
  getEpoch,
  bumpEpoch,
  loadShopsBase,
  identify,
  touch,
  forcedHas,
  persist,
};