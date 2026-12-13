-- QuantCraft PostgreSQL 16 Schema
-- Priority-aligned for RBI Grade B / RBI Assistant (Priority 1) & SBI/IBPS PO & Clerk (Priority 2)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. USERS & PREFERENCES
-- ============================================================================
CREATE TABLE IF NOT EXISTS users (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email             TEXT UNIQUE NOT NULL,
  display_name      TEXT NOT NULL,
  exam_track        TEXT NOT NULL DEFAULT 'RBI Grade B'
                    CHECK (exam_track IN ('RBI Grade B', 'RBI Assistant', 'SBI / IBPS PO')),
  theme             TEXT NOT NULL DEFAULT 'light'
                    CHECK (theme IN ('light', 'dark')),
  daily_drill_goal  INT NOT NULL DEFAULT 30 CHECK (daily_drill_goal BETWEEN 5 AND 500),
  streak_days       INT NOT NULL DEFAULT 0 CHECK (streak_days >= 0),
  last_active_date  DATE,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 2. CURRICULUM: PRIORITY-RANKED TOPICS (16 RBI & BANK MODULES)
-- ============================================================================
CREATE TABLE IF NOT EXISTS topics (
  id                TEXT PRIMARY KEY,              -- e.g. 'di', 'number-series', 'quadratic'
  rank              SMALLINT NOT NULL UNIQUE CHECK (rank BETWEEN 1 AND 50),
  tier              SMALLINT NOT NULL CHECK (tier IN (1, 2, 3)),
  name              TEXT NOT NULL,
  rbi_weight        TEXT NOT NULL,                 -- e.g. '10–15 Qs · RBI Grade B Core'
  bank_weight       TEXT NOT NULL,                 -- e.g. '10–15 Qs'
  tagline           TEXT NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 3. SHORTCUTS LIBRARY (MULTIPLE EXAM-TESTED SHORTCUTS PER TOPIC)
-- ============================================================================
CREATE TABLE IF NOT EXISTS shortcuts (
  id                TEXT PRIMARY KEY,              -- e.g. 'di-frac', 'quad-sign'
  topic_id          TEXT NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  title             TEXT NOT NULL,
  priority_order    SMALLINT NOT NULL DEFAULT 1,
  difficulty        TEXT NOT NULL DEFAULT 'moderate'
                    CHECK (difficulty IN ('foundation', 'moderate', 'advanced')),
  trad_time_sec     SMALLINT NOT NULL CHECK (trad_time_sec > 0),
  fast_time_sec     SMALLINT NOT NULL CHECK (fast_time_sec > 0),
  exam_cue          TEXT NOT NULL,                 -- Pattern trigger to recognize in exam
  shortcut_rule     TEXT NOT NULL,                 -- Core mental math / algebraic rule
  example_question  TEXT NOT NULL,                 -- Moderate-level RBI/Bank worked example
  example_steps     JSONB NOT NULL,                -- Ordered array of strings for step-by-step reveal
  generator_key     TEXT,                          -- Optional key into server/src/generators/index.ts
  tags              TEXT[] NOT NULL DEFAULT '{}',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT example_steps_is_array CHECK (jsonb_typeof(example_steps) = 'array')
);

CREATE INDEX IF NOT EXISTS idx_shortcuts_topic_priority
  ON shortcuts (topic_id, priority_order);

CREATE INDEX IF NOT EXISTS idx_shortcuts_tags_gin
  ON shortcuts USING GIN (tags);

-- ============================================================================
-- 4. USER SHORTCUT MASTERY & SPACED REPETITION (SM-2 LITE)
-- ============================================================================
CREATE TABLE IF NOT EXISTS user_shortcut_progress (
  user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  shortcut_id       TEXT NOT NULL REFERENCES shortcuts(id) ON DELETE CASCADE,
  mastered          BOOLEAN NOT NULL DEFAULT FALSE,
  confidence_score  SMALLINT NOT NULL DEFAULT 0 CHECK (confidence_score BETWEEN 0 AND 100),
  times_practiced   INT NOT NULL DEFAULT 0 CHECK (times_practiced >= 0),
  avg_solve_ms      INT,
  next_review_at    TIMESTAMPTZ,
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, shortcut_id)
);

CREATE INDEX IF NOT EXISTS idx_user_shortcut_review
  ON user_shortcut_progress (user_id, next_review_at)
  WHERE mastered = FALSE;

-- ============================================================================
-- 5. DAILY 4x4 CALCULATION MATRIX SESSIONS
-- ============================================================================
CREATE TABLE IF NOT EXISTS daily_grid_sessions (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  grid_date         DATE NOT NULL,
  mode              TEXT NOT NULL CHECK (mode IN ('add', 'sub', 'mixed')),
  seed              TEXT NOT NULL,
  matrix            JSONB NOT NULL,                -- 4x4 integer array
  row_targets       JSONB NOT NULL,                -- [r0, r1, r2, r3]
  col_targets       JSONB NOT NULL,                -- [c0, c1, c2, c3]
  correct_cells     SMALLINT NOT NULL DEFAULT 0 CHECK (correct_cells BETWEEN 0 AND 8),
  duration_ms       INT NOT NULL CHECK (duration_ms >= 0),
  completed         BOOLEAN NOT NULL DEFAULT FALSE,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_daily_grid_user_date
  ON daily_grid_sessions (user_id, grid_date DESC);

-- ============================================================================
-- 6. CALC GYM SESSIONS (SQUARES, CUBES, ROOTS, FRACTIONS, VEDIC)
-- ============================================================================
CREATE TABLE IF NOT EXISTS calc_gym_sessions (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  drill_type        TEXT NOT NULL
                    CHECK (drill_type IN ('squares', 'cubes', 'sqrt', 'cbrt', 'fractions', 'vedic')),
  attempted         INT NOT NULL CHECK (attempted >= 0),
  correct           INT NOT NULL CHECK (correct >= 0 AND correct <= attempted),
  avg_ms            INT NOT NULL CHECK (avg_ms >= 0),
  best_streak       INT NOT NULL DEFAULT 0,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_calc_gym_user_recent
  ON calc_gym_sessions (user_id, created_at DESC);

-- ============================================================================
-- 7. PROCEDURAL & CURATED PRACTICE ATTEMPTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS practice_attempts (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  topic_id          TEXT NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  shortcut_id       TEXT REFERENCES shortcuts(id) ON DELETE SET NULL,
  generator_key     TEXT,
  question_payload  JSONB NOT NULL,                -- Generated question, parameters & canonical answer
  user_answer       TEXT,
  is_correct        BOOLEAN NOT NULL,
  solve_ms          INT NOT NULL CHECK (solve_ms >= 0),
  steps_revealed    SMALLINT NOT NULL DEFAULT 0,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_attempts_user_topic
  ON practice_attempts (user_id, topic_id, created_at DESC);

-- ============================================================================
-- 8. UPDATED_AT TRIGGER & ANALYTICS VIEWS
-- ============================================================================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_users_updated_at ON users;
CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_shortcuts_updated_at ON shortcuts;
CREATE TRIGGER trg_shortcuts_updated_at
  BEFORE UPDATE ON shortcuts FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_progress_updated_at ON user_shortcut_progress;
CREATE TRIGGER trg_progress_updated_at
  BEFORE UPDATE ON user_shortcut_progress FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE OR REPLACE VIEW v_user_topic_readiness AS
SELECT
  u.id AS user_id,
  t.id AS topic_id,
  t.rank,
  t.tier,
  t.name AS topic_name,
  COUNT(s.id) AS total_shortcuts,
  COUNT(usp.shortcut_id) FILTER (WHERE usp.mastered = TRUE) AS mastered_shortcuts,
  ROUND(
    COALESCE(
      100.0 * COUNT(usp.shortcut_id) FILTER (WHERE usp.mastered = TRUE) / NULLIF(COUNT(s.id), 0),
      0
    ),
    1
  ) AS mastery_pct
FROM users u
CROSS JOIN topics t
LEFT JOIN shortcuts s ON s.topic_id = t.id
LEFT JOIN user_shortcut_progress usp
  ON usp.user_id = u.id AND usp.shortcut_id = s.id
GROUP BY u.id, t.id, t.rank, t.tier, t.name;
