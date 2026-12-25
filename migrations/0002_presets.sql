CREATE TABLE IF NOT EXISTS fleet_presets (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  devices INTEGER NOT NULL DEFAULT 50,
  techs INTEGER NOT NULL DEFAULT 3,
  employees INTEGER NOT NULL DEFAULT 50,
  billing_cycle TEXT NOT NULL DEFAULT 'annual' CHECK (billing_cycle IN ('annual', 'monthly')),
  tool_slugs_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_fleet_presets_user_updated
  ON fleet_presets (user_id, updated_at DESC);
