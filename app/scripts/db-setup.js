'use strict';

require('../server/lib/config');
const db = require('../server/lib/db');

async function main() {
  if (!db.usingDb()) {
    console.error('Set DATABASE_URL in .env first (Neon connection string).');
    process.exit(1);
  }
  await db.ensureSchema();
  const p = await db.ping();
  console.log(p.ok ? 'Neon schema ready (kt_store).' : 'Ping failed.');
  process.exit(p.ok ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
