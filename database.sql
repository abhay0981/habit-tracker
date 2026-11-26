-- ============================================================
-- database.sql - Habit Tracker Database Schema
-- ============================================================
-- Database: habit_tracker
--
-- HOW TO USE THIS FILE:
-- 1. Open pgAdmin or the PostgreSQL Query Tool
-- 2. Create a database named "habit_tracker" (see README)
-- 3. Connect to the "habit_tracker" database
-- 4. Open this file and run it in the Query Tool
-- 5. All tables will be created automatically
-- ============================================================


-- ─── TABLE: users ────────────────────────────────────────────────────────────
-- Stores all registered users of the application
CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,              -- Auto-incrementing unique ID
  first_name    VARCHAR(100) NOT NULL,           -- User's first name
  last_name     VARCHAR(100) NOT NULL,           -- User's last name
  email         VARCHAR(255) NOT NULL UNIQUE,    -- Email must be unique across all users
  password_hash TEXT NOT NULL,                   -- Hashed password (never store plain text)
  created_at    TIMESTAMP DEFAULT NOW()          -- When the account was created
);


-- ─── TABLE: habits ────────────────────────────────────────────────────────────
-- Stores all habits created by users
CREATE TABLE IF NOT EXISTS habits (
  id          SERIAL PRIMARY KEY,

  -- Foreign key: connects this habit to the user who created it
  -- ON DELETE CASCADE: if a user is deleted, all their habits are deleted too
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  name        VARCHAR(255) NOT NULL,                  -- Name of the habit (required)
  description TEXT,                                    -- Optional longer description
  start_date  DATE NOT NULL,                           -- When the habit begins (required)
  frequency   VARCHAR(50) NOT NULL DEFAULT 'daily',   -- 'daily' for now (future: weekly, etc.)
  is_archived BOOLEAN NOT NULL DEFAULT false,          -- false = active, true = archived

  created_at  TIMESTAMP DEFAULT NOW(),
  updated_at  TIMESTAMP DEFAULT NOW()
);


-- ─── TABLE: habit_completions ─────────────────────────────────────────────────
-- Stores a record each time a user marks a habit as complete for a specific date
CREATE TABLE IF NOT EXISTS habit_completions (
  id             SERIAL PRIMARY KEY,

  -- Foreign key: which habit was completed
  -- ON DELETE CASCADE: if a habit is deleted, all its completion records are deleted
  habit_id       INTEGER NOT NULL REFERENCES habits(id) ON DELETE CASCADE,

  completed_date DATE NOT NULL,         -- The date the habit was completed (YYYY-MM-DD)
  created_at     TIMESTAMP DEFAULT NOW(),

  -- UNIQUE constraint: prevents the same habit from being marked complete
  -- more than once on the same date
  UNIQUE (habit_id, completed_date)
);


-- ─── INDEXES ──────────────────────────────────────────────────────────────────
-- Indexes speed up common database lookups

-- Quickly find all habits for a specific user
CREATE INDEX IF NOT EXISTS idx_habits_user_id ON habits(user_id);

-- Quickly find all completions for a specific habit
CREATE INDEX IF NOT EXISTS idx_completions_habit_id ON habit_completions(habit_id);

-- Quickly look up completions by date (useful for calendar view and dashboard)
CREATE INDEX IF NOT EXISTS idx_completions_date ON habit_completions(completed_date);

-- Index on email for fast user lookups during login
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);


-- ─── VERIFICATION ─────────────────────────────────────────────────────────────
-- After running this file, you can verify tables were created by running:
--   SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';
--
-- You should see:
--   users
--   habits
--   habit_completions
