'use strict';

const crypto = require('crypto');

function hashPwSha256(pw, salt) {
  return crypto.createHash('sha256').update(`${salt}\n${String(pw)}`).digest('hex');
}

function hashPw(pw, salt) {
  return hashPwSha256(pw, salt);
}

function setSecret(db, storeId, pw) {
  const salt = crypto.randomBytes(12).toString('hex');
  db.secrets[storeId] = {
    salt,
    hash: hashPw(pw, salt),
    algo: 'sha256',
  };
}

function checkSecret(db, storeId, pw) {
  const s = db.secrets[storeId];
  if (!s || s.salt == null || s.hash == null) return false;
  const salt = String(s.salt);
  const want = String(s.hash);
  const algo = String(s.algo ?? '').toLowerCase();

  if (algo === 'sha256' || algo === '') {
    const got = hashPwSha256(pw, salt);
    if (got.length === want.length && crypto.timingSafeEqual(Buffer.from(got), Buffer.from(want))) {
      if (algo === '') db.secrets[storeId].algo = 'sha256';
      return true;
    }
    if (algo === 'sha256') return false;
  }

  // Legacy scrypt hashes are not verified in the Node port.
  return false;
}

module.exports = {
  hashPwSha256,
  hashPw,
  setSecret,
  checkSecret,
};