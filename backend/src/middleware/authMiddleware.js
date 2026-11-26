// authMiddleware.js - Protects routes so only logged-in users can access them
// It checks the JWT token that the frontend sends in the Authorization header

const jwt = require('jsonwebtoken');
require('dotenv').config();

// This function runs before protected route handlers
// If the token is valid, it attaches user info to req.user and calls next()
// If the token is missing or invalid, it returns a 401 Unauthorized error
function authMiddleware(req, res, next) {
  // The token is sent in the header like: Authorization: Bearer <token>
  const authHeader = req.headers['authorization'];

  if (!authHeader) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }

  // Split "Bearer <token>" to get just the token part
  const token = authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access denied. Token missing.' });
  }

  try {
    // jwt.verify checks if the token is valid and not expired
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach the decoded user info (id and email) to the request object
    // Now any route handler that uses this middleware can access req.user
    req.user = decoded;

    // Call next() to continue to the actual route handler
    next();
  } catch (error) {
    // Token is invalid or expired
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
}

module.exports = authMiddleware;
