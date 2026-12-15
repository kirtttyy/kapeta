const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../..');

function loadEnvFile() {
  const file = path.join(ROOT, '.env');
  if (!fs.existsSync(file)) return;
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i < 0) continue;
    const name = t.slice(0, i).trim();
    let value = t.slice(i + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (name && process.env[name] === undefined) {
      process.env[name] = value;
    }
  }
}

loadEnvFile();

function env(name, fallback = '') {
  const v = process.env[name];
  return v == null || v === '' ? fallback : String(v).trim();
}

const config = {
  root: ROOT,
  port: Number(env('PORT', '8080')) || 8080,
  adminUser: env('ADMIN_USER', 'ADMIN').toUpperCase(),
  adminPass: env('ADMIN_PASS', ''),
  /** Neon / Postgres connection string. Empty = JSON file store only. */
  databaseUrl: env('DATABASE_URL', ''),
  /** Google Identity Services client ID (OAuth Web client). Empty = Google buttons disabled. */
  googleClientId: env('GOOGLE_CLIENT_ID', ''),
  uploadDir: env('UPLOAD_DIR', '') || path.join(ROOT, 'public', 'uploads'),
  storePath: path.join(ROOT, 'data', 'express-store.json'),
  shopsPaths: [
    path.join(ROOT, 'data', 'shops.json'),
    path.join(ROOT, 'public', 'data', 'shops.json'),
  ],
  publicDir: path.join(ROOT, 'public'),
  viewsDir: path.join(ROOT, 'views'),
};

module.exports = { config, env, ROOT };
