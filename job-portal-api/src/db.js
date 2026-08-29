const { Pool } = require('pg')
require('dotenv').config()

const pool = new Pool({
  host:     process.env.DB_HOST,
  port:     process.env.DB_PORT,
  database: process.env.DB_NAME,
  user:     process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  // Supabase requires SSL for connections from outside its own network
  // (like Railway). Without this, connections fail.
  ssl: {
    rejectUnauthorized: false,
  },
})

// Test the connection
pool.connect((err, client, release) => {
  if (err) {
    console.error('Database connection failed:', err.message || err)
  } else {
    console.log('Connected to PostgreSQL')
    release()
  }
})

module.exports = pool