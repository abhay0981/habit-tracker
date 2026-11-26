// db.js - This file sets up the connection to our PostgreSQL database
// We use the 'pg' package to connect to PostgreSQL

const { Pool } = require('pg');

// dotenv lets us read values from the .env file
require('dotenv').config();

// Pool manages a collection of database connections
// Instead of opening a new connection for every request, it reuses existing ones
const pool = new Pool({
  host: process.env.DB_HOST,         // e.g. localhost
  port: process.env.DB_PORT,         // e.g. 5432
  database: process.env.DB_NAME,     // habit_tracker
  user: process.env.DB_USER,         // postgres
  password: process.env.DB_PASSWORD, // your password
});

// Test the connection when the server starts
pool.connect((err, client, release) => {
  if (err) {
    console.error('❌ Error connecting to PostgreSQL:', err.message);
  } else {
    console.log('✅ Connected to PostgreSQL database successfully!');
    release(); // return the client back to the pool
  }
});

// Export pool so other files can use it to run SQL queries
module.exports = pool;
