// completionController.js - Handles marking habits as complete and viewing history

const pool = require('../config/db');

// ─── GET COMPLETIONS FOR A HABIT ─────────────────────────────────────────────
// GET /api/habits/:id/completions
// Returns all completion records for a specific habit
// Can filter by month using ?year=2024&month=11 query parameters
async function getCompletions(req, res) {
  const { id } = req.params;
  const { year, month } = req.query;

  try {
    // First verify the habit belongs to this user
    const habitCheck = await pool.query(
      'SELECT id FROM habits WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );

    if (habitCheck.rows.length === 0) {
      return res.status(404).json({ message: 'Habit not found.' });
    }

    let query = 'SELECT * FROM habit_completions WHERE habit_id = $1';
    let params = [id];

    // If year and month are provided, filter completions to that month
    if (year && month) {
      query += ' AND EXTRACT(YEAR FROM completed_date) = $2 AND EXTRACT(MONTH FROM completed_date) = $3';
      params.push(year, month);
    }

    query += ' ORDER BY completed_date DESC';

    const result = await pool.query(query, params);

    return res.status(200).json({ completions: result.rows });
  } catch (error) {
    console.error('Get completions error:', error.message);
    return res.status(500).json({ message: 'Server error.' });
  }
}

// ─── MARK HABIT AS COMPLETE ──────────────────────────────────────────────────
// POST /api/habits/:id/completions
// Marks a habit as completed for a specific date
async function addCompletion(req, res) {
  const { id } = req.params;
  const { completed_date } = req.body;

  if (!completed_date) {
    return res.status(400).json({ message: 'Completion date is required.' });
  }

  // Basic date validation
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(completed_date)) {
    return res.status(400).json({ message: 'Date must be in YYYY-MM-DD format.' });
  }

  try {
    // Check ownership of the habit
    const habitCheck = await pool.query(
      'SELECT id FROM habits WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );

    if (habitCheck.rows.length === 0) {
      return res.status(404).json({ message: 'Habit not found.' });
    }

    // Insert the completion record
    // The UNIQUE constraint on (habit_id, completed_date) in the database
    // will prevent duplicate completions for the same day
    const result = await pool.query(
      `INSERT INTO habit_completions (habit_id, completed_date)
       VALUES ($1, $2)
       RETURNING *`,
      [id, completed_date]
    );

    return res.status(201).json({
      message: 'Habit marked as complete!',
      completion: result.rows[0],
    });
  } catch (error) {
    // PostgreSQL error code 23505 = unique_violation (duplicate entry)
    if (error.code === '23505') {
      return res.status(409).json({ message: 'Habit already completed for this date.' });
    }
    console.error('Add completion error:', error.message);
    return res.status(500).json({ message: 'Server error.' });
  }
}

// ─── UNDO COMPLETION ─────────────────────────────────────────────────────────
// DELETE /api/habits/:id/completions/:completionId
// Removes a completion record (undo a completion)
async function deleteCompletion(req, res) {
  const { id, completionId } = req.params;

  try {
    // We join with habits to make sure the completion belongs to this user's habit
    const result = await pool.query(
      `DELETE FROM habit_completions
       WHERE id = $1
         AND habit_id = $2
         AND habit_id IN (SELECT id FROM habits WHERE user_id = $3)
       RETURNING *`,
      [completionId, id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Completion record not found.' });
    }

    return res.status(200).json({ message: 'Completion removed successfully.' });
  } catch (error) {
    console.error('Delete completion error:', error.message);
    return res.status(500).json({ message: 'Server error.' });
  }
}

module.exports = { getCompletions, addCompletion, deleteCompletion };
