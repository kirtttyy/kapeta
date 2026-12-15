/**
 * Google ID token verify (no DB / no extra platforms).
 * Uses Google's tokeninfo endpoint — fine for pre-production JSON-store phase.
 */
const { config, env } = require('./config');

function googleClientId() {
  return env('GOOGLE_CLIENT_ID', '') || config.googleClientId || '';
}

/**
 * @param {string} idToken
 * @returns {Promise<{ sub: string, email: string, emailVerified: boolean, givenName: string, familyName: string, picture: string, name: string }>}
 */
async function verifyGoogleIdToken(idToken) {
  const clientId = googleClientId();
  if (!clientId) {
    const err = new Error('Google sign-in is not configured on this server.');
    err.code = 'NO_GOOGLE';
    throw err;
  }
  const token = String(idToken || '').trim();
  if (!token || token.length > 4096) {
    const err = new Error('Invalid Google sign-in.');
    err.code = 'BAD_GOOGLE';
    throw err;
  }

  const url =
    'https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(token);
  const res = await fetch(url, { cache: 'no-store' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error('Google sign-in expired. Try again.');
    err.code = 'BAD_GOOGLE';
    throw err;
  }

  const aud = String(data.aud || '');
  if (aud !== clientId) {
    const err = new Error('Google sign-in is not for this app.');
    err.code = 'BAD_GOOGLE';
    throw err;
  }

  const email = String(data.email || '').trim().toLowerCase();
  const emailVerified =
    data.email_verified === true ||
    data.email_verified === 'true' ||
    String(data.email_verified) === '1';
  if (!email || !emailVerified) {
    const err = new Error('Your Google email must be verified.');
    err.code = 'EMAIL';
    throw err;
  }

  return {
    sub: String(data.sub || ''),
    email,
    emailVerified: true,
    givenName: String(data.given_name || '').trim(),
    familyName: String(data.family_name || '').trim(),
    picture: String(data.picture || '').trim(),
    name: String(data.name || '').trim(),
  };
}

module.exports = { googleClientId, verifyGoogleIdToken };
