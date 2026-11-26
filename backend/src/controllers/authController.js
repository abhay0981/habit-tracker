// authController.js - Handles user registration, login, and profile retrieval
// Each function here corresponds to a specific API endpoint

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
require('dotenv').config();

// ─── REGISTER ───────────────────────────────────────────────────────────────
// POST /api/auth/register
// Creates a new user account
async function register(req, res) {
  const { first_name, last_name, email, password } = req.body;

  // Basic validation - check that all required fields are present
  if (!first_name || !last_name || !email || !password) {
    return res.status(400).json({ message: 'All fields are required.' });
  }

  // Validate email format using a simple regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: 'Please enter a valid email address.' });
  }

  // Password must be at least 8 characters
  if (password.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters long.' });
  }

  try {
    // Check if a user with this email already exists
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [email.toLowerCase()]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    // Hash the password before saving it to the database
    // bcrypt.hash(password, saltRounds) - saltRounds=10 is a good balance of security and speed
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert the new user into the database
    // We use parameterized queries ($1, $2, ...) to prevent SQL injection
    const result = await pool.query(
      `INSERT INTO users (first_name, last_name, email, password_hash)
       VALUES ($1, $2, $3, $4)
       RETURNING id, first_name, last_name, email, created_at`,
      [first_name.trim(), last_name.trim(), email.toLowerCase(), hashedPassword]
    );

    const newUser = result.rows[0];

    // Create a JWT token for the new user so they are automatically logged in
    const token = jwt.sign(
      { id: newUser.id, email: newUser.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' } // token expires in 7 days
    );

    return res.status(201).json({
      message: 'Account created successfully!',
      token,
      user: {
        id: newUser.id,
        first_name: newUser.first_name,
        last_name: newUser.last_name,
        email: newUser.email,
      },
    });
  } catch (error) {
    console.error('Register error:', error.message);
    return res.status(500).json({ message: 'Server error. Please try again later.' });
  }
}

// ─── LOGIN ───────────────────────────────────────────────────────────────────
// POST /api/auth/login
// Verifies the user's credentials and returns a JWT token
async function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  try {
    // Find the user by email
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email.toLowerCase()]
    );

    if (result.rows.length === 0) {
      // We say "Invalid credentials" instead of "Email not found" for security reasons
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const user = result.rows[0];

    // Compare the provided password with the stored hashed password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // Generate a JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(200).json({
      message: 'Login successful!',
      token,
      user: {
        id: user.id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error('Login error:', error.message);
    return res.status(500).json({ message: 'Server error. Please try again later.' });
  }
}

// ─── GET CURRENT USER ────────────────────────────────────────────────────────
// GET /api/auth/me
// Returns info about the currently logged-in user (requires a valid token)
async function getMe(req, res) {
  try {
    // req.user is set by our authMiddleware
    const result = await pool.query(
      'SELECT id, first_name, last_name, email, created_at FROM users WHERE id = $1',
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    return res.status(200).json({ user: result.rows[0] });
  } catch (error) {
    console.error('GetMe error:', error.message);
    return res.status(500).json({ message: 'Server error.' });
  }
}

module.exports = { register, login, getMe };
