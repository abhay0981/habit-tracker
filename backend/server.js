// server.js - The entry point of the backend application
// This file sets up the Express server and connects all the route files

const express = require('express');
const cors = require('cors');
require('dotenv').config(); // Load environment variables from .env file

// Import our route files
const authRoutes = require('./src/routes/authRoutes');
const habitRoutes = require('./src/routes/habitRoutes');
const dashboardRoutes = require('./src/routes/dashboardRoutes');

// Initialize the database connection (this runs the connection test on startup)
require('./src/config/db');

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ──────────────────────────────────────────────────────────────

// Allow requests from the frontend (React runs on port 5173 by default)
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}));

// Parse incoming request bodies as JSON
app.use(express.json());

// ─── Routes ─────────────────────────────────────────────────────────────────

// All auth routes will be prefixed with /api/auth
// e.g. POST /api/auth/register, POST /api/auth/login
app.use('/api/auth', authRoutes);

// All habit routes will be prefixed with /api/habits
// e.g. GET /api/habits, POST /api/habits
app.use('/api/habits', habitRoutes);

// Dashboard routes
// e.g. GET /api/dashboard/stats
app.use('/api/dashboard', dashboardRoutes);

// ─── Health Check ────────────────────────────────────────────────────────────
// Simple route to check that the server is running
app.get('/', (req, res) => {
  res.json({ message: 'Habit Tracker API is running!' });
});

// ─── 404 Handler ─────────────────────────────────────────────────────────────
// Catches any routes that don't match the ones above
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found.' });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
// Catches any errors that weren't handled in the route controllers
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.message);
  res.status(500).json({ message: 'Something went wrong on the server.' });
});

// ─── Start Server ────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});
