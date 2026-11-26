// dashboardRoutes.js - API route for dashboard statistics

const express = require('express');
const router = express.Router();

const { getDashboardStats } = require('../controllers/dashboardController');
const authMiddleware = require('../middleware/authMiddleware');

// GET /api/dashboard/stats - requires login
router.get('/stats', authMiddleware, getDashboardStats);

module.exports = router;
