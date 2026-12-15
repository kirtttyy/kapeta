'use strict';

const { Pool } = require('pg');
const { env } = require('./config');

let pool = null;

function databaseUrl() {
  let url = env('DATABASE_URL', '');
  if (!url) return '';
  // Node `pg` is happier without channel_binding=require on some Neon strings.
  url = url.replace(/([&?])channel_binding=require&?/g, '$1').replace(/[?&]$/, '');
  return url;
}

function usingDb() {
  return Boolean(databaseUrl());
}

function getPool() {
  if (!usingDb()) return null;
  if (!pool) {
    pool = new Pool({
      connectionString: databaseUrl(),
      ssl: { rejectUnauthorized: false },
      max: 5,
      idleTimeoutMillis: 30000,
    });
    pool.on('error', (err) => {
      console.error('[db] pool error', err.message || err);
    });
  }
  return pool;
}

async function ensureSchema() {
  const p = getPool();
  if (!p) return;
  await p.query(`
    CREATE TABLE IF NOT EXISTS kt_store (
      id text PRIMARY KEY DEFAULT 'main',
      payload jsonb NOT NULL,
      updated_at timestamptz NOT NULL DEFAULT now()
    );
  `);
  await p.query(`
    INSERT INTO kt_store (id, payload)
    VALUES ('main', '{}'::jsonb)
    ON CONFLICT (id) DO NOTHING;
  `);
}

async function loadPayload() {
  const p = getPool();
  if (!p) return null;
  const r = await p.query(`SELECT payload FROM kt_store WHERE id = 'main' LIMIT 1`);
  if (!r.rows.length) return null;
  return r.rows[0].payload;
}

async function savePayload(payload) {
  const p = getPool();
  if (!p) return;
  await p.query(
    `INSERT INTO kt_store (id, payload, updated_at)
     VALUES ('main', $1::jsonb, now())
     ON CONFLICT (id) DO UPDATE
       SET payload = EXCLUDED.payload, updated_at = now()`,
    [JSON.stringify(payload)]
  );
}

async function ping() {
  const p = getPool();
  if (!p) return { ok: false, reason: 'no_database_url' };
  const r = await p.query('SELECT 1 AS ok');
  return { ok: r.rows[0]?.ok === 1 };
}

module.exports = {
  databaseUrl,
  usingDb,
  getPool,
  ensureSchema,
  loadPayload,
  savePayload,
  ping,
};
