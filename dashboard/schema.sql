-- Quillyst Stats: daily Search Console + PostHog data.
-- Positions are stored impression-weighted (position * impressions) so ranges can be averaged correctly.
CREATE TABLE IF NOT EXISTS gsc_daily (
  date TEXT PRIMARY KEY,
  clicks INTEGER NOT NULL,
  impressions INTEGER NOT NULL,
  pos_weighted REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS gsc_dim (
  date TEXT NOT NULL,
  dim TEXT NOT NULL,          -- page | query | country | device
  key TEXT NOT NULL,
  clicks INTEGER NOT NULL,
  impressions INTEGER NOT NULL,
  pos_weighted REAL NOT NULL,
  PRIMARY KEY (date, dim, key)
);
CREATE TABLE IF NOT EXISTS ph_daily (
  date TEXT PRIMARY KEY,
  pageviews INTEGER NOT NULL,
  visitors INTEGER NOT NULL,
  sessions INTEGER NOT NULL,
  session_seconds REAL NOT NULL,  -- sum of session durations
  bounces INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS ph_dim (
  date TEXT NOT NULL,
  dim TEXT NOT NULL,          -- page | channel | referrer | country | device | event
  key TEXT NOT NULL,
  a INTEGER NOT NULL,         -- page: views; channel/referrer: sessions; country/device: visitors; event: count
  b INTEGER NOT NULL,         -- page: visitors; others: 0
  PRIMARY KEY (date, dim, key)
);
CREATE TABLE IF NOT EXISTS sync_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at TEXT NOT NULL,
  source TEXT NOT NULL,       -- gsc | posthog
  status TEXT NOT NULL,       -- ok | error | skipped
  rows INTEGER NOT NULL DEFAULT 0,
  message TEXT
);
CREATE INDEX IF NOT EXISTS gsc_dim_dim_date ON gsc_dim (dim, date);
CREATE INDEX IF NOT EXISTS ph_dim_dim_date ON ph_dim (dim, date);

-- Search Console via "Connect Google" (OAuth): one row with the owner's read-only refresh token
CREATE TABLE IF NOT EXISTS google_auth (id INTEGER PRIMARY KEY CHECK (id = 1), refresh_token TEXT NOT NULL, email TEXT, site TEXT, connected_at TEXT NOT NULL);
