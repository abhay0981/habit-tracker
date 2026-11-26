// habitController.js - Handles all habit CRUD operations
// Create, Read, Update, Delete, Archive, Restore

const pool = require('../config/db');

// ─── GET ALL ACTIVE HABITS ───────────────────────────────────────────────────
// GET /api/habits
// Returns all active (non-archived) habits for the logged-in user
async function getHabits(req, res) {
  try {
    const result = await pool.query(
      `SELECT * FROM habits
       WHERE user_id = $1 AND is_archived = false
       ORDER BY created_at DESC`,
      [req.user.id]
    );
    return res.status(200).json({ habits: result.rows });
  } catch (error) {
    console.error('Get habits error:', error.message);
    return res.status(500).json({ message: 'Server error.' });
  }
}

// ─── GET ARCHIVED HABITS ─────────────────────────────────────────────────────
// GET /api/habits/archived
// Returns all archived habits for the logged-in user
async function getArchivedHabits(req, res) {
  try {
    const result = await pool.query(
      `SELECT * FROM habits
       WHERE user_id = $1 AND is_archived = true
       ORDER BY updated_at DESC`,
      [req.user.id]
    );
    return res.status(200).json({ habits: result.rows });
  } catch (error) {
    console.error('Get archived habits error:', error.message);
    return res.status(500).json({ message: 'Server error.' });
  }
}

// ─── GET SINGLE HABIT ────────────────────────────────────────────────────────
// GET /api/habits/:id
// Returns one specific habit - only if it belongs to the logged-in user
async function getHabitById(req, res) {
  const { id } = req.params;

  try {
    const result = await pool.query(
      'SELECT * FROM habits WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Habit not found.' });
    }

    return res.status(200).json({ habit: result.rows[0] });
  } catch (error) {
    console.error('Get habit by id error:', error.message);
    return res.status(500).json({ message: 'Server error.' });
  }
}

// ─── CREATE HABIT ─────────────────────────────────────────────────────────────
// POST /api/habits
// Creates a new habit for the logged-in user
async function createHabit(req, res) {
  const { name, description, start_date, frequency } = req.body;

  // Validate required fields
  if (!name || !start_date) {
    return res.status(400).json({ message: 'Habit name and start date are required.' });
  }

  if (name.trim().length === 0) {
    return res.status(400).json({ message: 'Habit name cannot be empty.' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO habits (user_id, name, description, start_date, frequency)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        req.user.id,
        name.trim(),
        description ? description.trim() : null,
        start_date,
        frequency || 'daily',
      ]
    );

    return res.status(201).json({
      message: 'Habit created successfully!',
      habit: result.rows[0],
    });
  } catch (error) {
    console.error('Create habit error:', error.message);
    return res.status(500).json({ message: 'Server error.' });
  }
}

// ─── UPDATE HABIT ─────────────────────────────────────────────────────────────
// PUT /api/habits/:id
// Updates a habit - but does NOT delete any completion history
async function updateHabit(req, res) {
  const { id } = req.params;
  const { name, description, start_date, frequency } = req.body;

  if (!name || !start_date) {
    return res.status(400).json({ message: 'Habit name and start date are required.' });
  }

  try {
    // First check that this habit belongs to the logged-in user
    const existing = await pool.query(
      'SELECT id FROM habits WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({ message: 'Habit not found.' });
    }

    // Update the habit fields - completion history in habit_completions is NOT touched
    const result = await pool.query(
      `UPDATE habits
       SET name = $1, description = $2, start_date = $3, frequency = $4, updated_at = NOW()
       WHERE id = $5 AND user_id = $6
       RETURNING *`,
      [
        name.trim(),
        description ? description.trim() : null,
        start_date,
        frequency || 'daily',
        id,
        req.user.id,
      ]
    );

    return res.status(200).json({
      message: 'Habit updated successfully!',
      habit: result.rows[0],
    });
  } catch (error) {
    console.error('Update habit error:', error.message);
    return res.status(500).json({ message: 'Server error.' });
  }
}

// ─── DELETE HABIT ─────────────────────────────────────────────────────────────
// DELETE /api/habits/:id
// Permanently deletes a habit and all its completion records
async function deleteHabit(req, res) {
  const { id } = req.params;

  try {
    // Check ownership first
    const existing = await pool.query(
      'SELECT id FROM habits WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({ message: 'Habit not found.' });
    }

    // The ON DELETE CASCADE in the database will automatically delete
    // all habit_completions records for this habit
    await pool.query('DELETE FROM habits WHERE id = $1 AND user_id = $2', [id, req.user.id]);

    return res.status(200).json({ message: 'Habit deleted successfully.' });
  } catch (error) {
    console.error('Delete habit error:', error.message);
    return res.status(500).json({ message: 'Server error.' });
  }
}

// ─── ARCHIVE HABIT ────────────────────────────────────────────────────────────
// PATCH /api/habits/:id/archive
// Archives a habit (marks it as inactive) but keeps all history
async function archiveHabit(req, res) {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `UPDATE habits
       SET is_archived = true, updated_at = NOW()
       WHERE id = $1 AND user_id = $2
       RETURNING *`,
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Habit not found.' });
    }

    return res.status(200).json({
      message: 'Habit archived successfully.',
      habit: result.rows[0],
    });
  } catch (error) {
    console.error('Archive habit error:', error.message);
    return res.status(500).json({ message: 'Server error.' });
  }
}

// ─── RESTORE HABIT ───────────────────────────────────────────────────────────
// PATCH /api/habits/:id/restore
// Restores an archived habit back to active
async function restoreHabit(req, res) {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `UPDATE habits
       SET is_archived = false, updated_at = NOW()
       WHERE id = $1 AND user_id = $2
       RETURNING *`,
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Habit not found.' });
    }

    return res.status(200).json({
      message: 'Habit restored successfully.',
      habit: result.rows[0],
    });
  } catch (error) {
    console.error('Restore habit error:', error.message);
    return res.status(500).json({ message: 'Server error.' });
  }
}

module.exports = {
  getHabits,
  getArchivedHabits,
  getHabitById,
  createHabit,
  updateHabit,
  deleteHabit,
  archiveHabit,
  restoreHabit,
};
