// authRoutes.js - Defines the API routes for authentication

const express = require('express');
const router = express.Router();

const { register, login, getMe } = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

// Public routes - no token required
router.post('/register', register);
router.post('/login', login);

// Protected route - requires a valid JWT token
// authMiddleware runs first, then getMe
router.get('/me', authMiddleware, getMe);

module.exports = router;
