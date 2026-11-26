// dashboardController.js - Returns summary statistics for the dashboard
// All numbers come from real PostgreSQL queries - no fake/hardcoded data

const pool = require('../config/db');

// GET /api/dashboard/stats
// Returns:
//   - Total active habits
//   - Total completions this week
//   - Overall completion rate (%)
//   - Today's completions per habit
async function getDashboardStats(req, res) {
  const userId = req.user.id;

  try {
    // ── 1. Total Active Habits ───────────────────────────────────────────────
    const activeHabitsResult = await pool.query(
      `SELECT COUNT(*) AS total
       FROM habits
       WHERE user_id = $1 AND is_archived = false`,
      [userId]
    );
    const totalActiveHabits = parseInt(activeHabitsResult.rows[0].total, 10);

    // ── 2. Completions This Week ─────────────────────────────────────────────
    // "This week" means Monday through today
    const weekCompletionsResult = await pool.query(
      `SELECT COUNT(*) AS total
       FROM habit_completions hc
       JOIN habits h ON hc.habit_id = h.id
       WHERE h.user_id = $1
         AND hc.completed_date >= date_trunc('week', CURRENT_DATE)
         AND hc.completed_date <= CURRENT_DATE`,
      [userId]
    );
    const weekCompletions = parseInt(weekCompletionsResult.rows[0].total, 10);

    // ── 3. Overall Completion Rate ───────────────────────────────────────────
    // Formula: (Completed Habit Days / Expected Habit Days) × 100
    //
    // Expected days = For each active habit, count the days from start_date
    //                 through today (inclusive). Archived habits are EXCLUDED
    //                 from this calculation - we only measure active habits.
    //
    // If a habit started in the future, it contributes 0 expected days.
    const rateResult = await pool.query(
      `SELECT
         -- Count total completions for active habits from start_date to today
         COALESCE(
           (SELECT COUNT(*)
            FROM habit_completions hc
            JOIN habits h ON hc.habit_id = h.id
            WHERE h.user_id = $1
              AND h.is_archived = false
              AND hc.completed_date >= h.start_date
              AND hc.completed_date <= CURRENT_DATE),
           0
         ) AS completed_days,

         -- Sum of expected days for each active habit (days from start to today)
         COALESCE(
           (SELECT SUM(
             GREATEST(0, CURRENT_DATE - h.start_date + 1)
           )
            FROM habits h
            WHERE h.user_id = $1
              AND h.is_archived = false
              AND h.start_date <= CURRENT_DATE),
           0
         ) AS expected_days`,
      [userId]
    );

    const completedDays = parseInt(rateResult.rows[0].completed_days, 10);
    const expectedDays = parseInt(rateResult.rows[0].expected_days, 10);

    // Avoid division by zero
    const completionRate = expectedDays > 0
      ? Math.round((completedDays / expectedDays) * 100)
      : 0;

    // ── 4. Active Habits with Today's Completion Status ──────────────────────
    const habitsWithStatusResult = await pool.query(
      `SELECT
         h.id,
         h.name,
         h.description,
         h.start_date,
         h.frequency,
         h.created_at,
         -- Check if the habit was completed today
         CASE
           WHEN EXISTS (
             SELECT 1 FROM habit_completions hc
             WHERE hc.habit_id = h.id
               AND hc.completed_date = CURRENT_DATE
           ) THEN true
           ELSE false
         END AS completed_today,
         -- Get today's completion id if it exists (useful for undo)
         (SELECT hc.id FROM habit_completions hc
          WHERE hc.habit_id = h.id AND hc.completed_date = CURRENT_DATE
          LIMIT 1) AS today_completion_id
       FROM habits h
       WHERE h.user_id = $1
         AND h.is_archived = false
       ORDER BY h.created_at DESC`,
      [userId]
    );

    return res.status(200).json({
      stats: {
        totalActiveHabits,
        weekCompletions,
        completionRate,
        completedDays,
        expectedDays,
      },
      habits: habitsWithStatusResult.rows,
    });
  } catch (error) {
    console.error('Dashboard stats error:', error.message);
    return res.status(500).json({ message: 'Server error.' });
  }
}

module.exports = { getDashboardStats };
