-- Part 3A: Saved Current Affairs Bullet Notes linked to User/Admin Profile (Idempotent)

CREATE TABLE IF NOT EXISTS current_affairs_notes (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title           TEXT NOT NULL,
  category        TEXT NOT NULL DEFAULT 'financial'
                  CHECK (category IN ('financial', 'national', 'international', 'banking', 'appointments')),
  bullet_summary  TEXT NOT NULL,
  exam_hook       TEXT,
  source_url      TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ca_notes_user_cat_date
  ON current_affairs_notes (user_id, category, created_at DESC);