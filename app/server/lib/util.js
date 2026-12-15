'use strict';

const KT_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const KT_BAD_KEYS = { __proto__: true, constructor: true, prototype: true };

function nowMs() {
  return Date.now();
}

/** UTC ISO like PHP kt_iso (gmdate + .mmmZ). */
function iso(ms) {
  if (ms == null) ms = nowMs();
  const sec = Math.floor(ms / 1000);
  const milli = ms % 1000;
  const d = new Date(sec * 1000);
  const base = d.toISOString().slice(0, 19);
  return `${base}.${String(milli).padStart(3, '0')}Z`;
}

function norm(v) {
  return String(v ?? '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '');
}

function clean(set) {
  const out = {};
  if (!set || typeof set !== 'object' || Array.isArray(set)) return out;
  for (const [k, v] of Object.entries(set)) {
    if (KT_BAD_KEYS[k] || k.startsWith('_') || k === 'password') continue;
    out[k] = v;
  }
  return out;
}

function rid() {
  return require('crypto').randomBytes(24).toString('hex');
}

function randomCode(len) {
  let s = '';
  const alpha = KT_CODE_ALPHABET;
  const n = alpha.length;
  const crypto = require('crypto');
  for (let i = 0; i < len; i++) {
    s += alpha[crypto.randomInt(0, n)];
  }
  return s;
}

function distanceKm(aLat, aLng, bLat, bLng) {
  const v = [aLat, aLng, bLat, bLng].map((x) =>
    x === '' || x == null ? NaN : Number(x)
  );
  for (const x of v) {
    if (!Number.isFinite(x)) return null;
  }
  const rad = (x) => (x * Math.PI) / 180.0;
  const dLat = rad(v[2] - v[0]);
  const dLng = rad(v[3] - v[1]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(v[0])) * Math.cos(rad(v[2])) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h))) * 10) / 10;
}

/** Parse ISO-ish timestamp to ms (PHP strtotime * 1000). */
function parseTimeMs(raw) {
  if (!raw) return 0;
  const t = Date.parse(String(raw));
  return Number.isFinite(t) ? t : 0;
}

/** Normalize Express / plain header maps to lowercase keys. */
function normHeaders(headers) {
  const h = {};
  if (!headers || typeof headers !== 'object') return h;
  for (const [k, v] of Object.entries(headers)) {
    h[String(k).toLowerCase()] = Array.isArray(v) ? v[0] : v;
  }
  return h;
}

module.exports = {
  KT_CODE_ALPHABET,
  KT_BAD_KEYS,
  nowMs,
  iso,
  norm,
  clean,
  rid,
  randomCode,
  distanceKm,
  parseTimeMs,
  normHeaders,
};