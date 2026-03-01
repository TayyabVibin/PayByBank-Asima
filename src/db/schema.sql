-- PayByBank POC Database Schema (SQLite)

CREATE TABLE IF NOT EXISTS merchants (
  id TEXT PRIMARY KEY,
  business_name VARCHAR(255) NOT NULL,
  account_number VARCHAR(10) NOT NULL,
  sort_code VARCHAR(6) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  google_review_url TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  merchant_id TEXT NOT NULL REFERENCES merchants(id),
  asima_payment_id VARCHAR(255) NOT NULL UNIQUE,
  merchant_reference VARCHAR(50) NOT NULL,
  amount INTEGER NOT NULL,
  currency VARCHAR(3) NOT NULL DEFAULT 'GBP',
  status VARCHAR(20) NOT NULL DEFAULT 'created' CHECK (status IN ('created', 'pending', 'authorised', 'settled', 'failed', 'cancelled')),
  redirect_url TEXT NOT NULL,
  creditor_name VARCHAR(255) NOT NULL,
  account_number VARCHAR(10) NOT NULL,
  sort_code VARCHAR(6) NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS payment_status_history (
  id TEXT PRIMARY KEY,
  payment_id TEXT NOT NULL REFERENCES payments(id),
  from_status VARCHAR(20),
  to_status VARCHAR(20) NOT NULL,
  source VARCHAR(20) NOT NULL CHECK (source IN ('webhook', 'polling', 'create')),
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS webhook_events (
  id TEXT PRIMARY KEY,
  webhook_event_id VARCHAR(255) NOT NULL UNIQUE,
  payment_id TEXT REFERENCES payments(id),
  processed_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS webhook_logs (
  id TEXT PRIMARY KEY,
  payment_id TEXT REFERENCES payments(id),
  raw_payload TEXT,
  received_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_payments_merchant_id ON payments(merchant_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_created_at ON payments(created_at);
CREATE INDEX IF NOT EXISTS idx_payment_status_history_payment_id ON payment_status_history(payment_id);
CREATE INDEX IF NOT EXISTS idx_webhook_events_webhook_event_id ON webhook_events(webhook_event_id);
