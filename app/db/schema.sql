-- KapeTa Express — Neon Postgres (document store)
-- Run once: npm run db:setup

CREATE TABLE IF NOT EXISTS kt_store (
  id text PRIMARY KEY DEFAULT 'main',
  payload jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO kt_store (id, payload)
VALUES ('main', '{}'::jsonb)
ON CONFLICT (id) DO NOTHING;
