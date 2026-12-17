-- Orders + leads for monetization
-- Run: npx wrangler d1 execute kirillovec-ai-studio --remote --file=migrations/0007_orders.sql

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  product TEXT NOT NULL,
  amount_rub INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  yookassa_id TEXT,
  user_id TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  paid_at TEXT,
  delivered_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_orders_email ON orders(email);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_yookassa ON orders(yookassa_id);

CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  source TEXT DEFAULT 'free_pack',
  created_at TEXT DEFAULT (datetime('now')),
  UNIQUE(email)
);

CREATE INDEX IF NOT EXISTS idx_leads_email ON leads(email);
