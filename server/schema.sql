-- ================================================================
--  PicBlender — Supabase Schema
--  HOW TO USE:
--    1. Go to Supabase Dashboard → your project → SQL Editor
--    2. Paste this entire script
--    3. Click "Run"
-- ================================================================

CREATE TABLE IF NOT EXISTS users (
  id            SERIAL          PRIMARY KEY,
  email         VARCHAR(255)    NOT NULL UNIQUE,
  password_hash VARCHAR(255)    NOT NULL,
  created_at    TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- Auto-update updated_at on row change
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_users_updated_at ON users;
CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Verify
SELECT 'users table is ready!' AS status;
