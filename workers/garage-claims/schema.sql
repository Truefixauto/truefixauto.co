CREATE TABLE IF NOT EXISTS claims (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  phone_hash TEXT NOT NULL,
  month_key TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('approved', 'waitlist', 'duplicate')),
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS claims_phone_status ON claims (phone_hash, status);
CREATE INDEX IF NOT EXISTS claims_month_status ON claims (month_key, status, created_at);

CREATE TABLE IF NOT EXISTS ip_hits (
  ip_hash TEXT NOT NULL,
  hit_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS ip_hits_lookup ON ip_hits (ip_hash, hit_at);
