// habitRoutes.js - Defines the API routes for habits

const express = require('express');
const router = express.Router();

const {
  getHabits,
  getArchivedHabits,
  getHabitById,
  createHabit,
  updateHabit,
  deleteHabit,
  archiveHabit,
  restoreHabit,
} = require('../controllers/habitController');

const {
  getCompletions,
  addCompletion,
  deleteCompletion,
} = require('../controllers/completionController');

const authMiddleware = require('../middleware/authMiddleware');

// All habit routes require authentication
// authMiddleware is applied to every route in this router
router.use(authMiddleware);

// Habit routes
router.get('/', getHabits);                             // GET  /api/habits
router.get('/archived', getArchivedHabits);             // GET  /api/habits/archived
router.get('/:id', getHabitById);                       // GET  /api/habits/:id
router.post('/', createHabit);                          // POST /api/habits
router.put('/:id', updateHabit);                        // PUT  /api/habits/:id
router.delete('/:id', deleteHabit);                     // DELETE /api/habits/:id
router.patch('/:id/archive', archiveHabit);             // PATCH /api/habits/:id/archive
router.patch('/:id/restore', restoreHabit);             // PATCH /api/habits/:id/restore

// Completion routes (nested under habits)
router.get('/:id/completions', getCompletions);         // GET  /api/habits/:id/completions
router.post('/:id/completions', addCompletion);         // POST /api/habits/:id/completions
router.delete('/:id/completions/:completionId', deleteCompletion); // DELETE /api/habits/:id/completions/:completionId

module.exports = router;
