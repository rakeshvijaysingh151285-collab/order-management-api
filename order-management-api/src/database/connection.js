/**
 * Database Connection Setup
 * 
 * Key Concepts:
 * - Connection pooling for efficiency
 * - Error handling for DB operations
 * - Promise-based connections
 * - Graceful error recovery
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

// Create connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'order_management',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelayMs: 0,
});

// Test the connection
pool.getConnection()
  .then(connection => {
    console.log('✅ MySQL Database connected successfully');
    connection.release();
  })
  .catch(error => {
    console.error('❌ Database connection failed:', error.message);
    // Don't exit if it's a development environment, allow retry
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  });

// Handle pool errors
pool.on('error', (error) => {
  console.error('Unexpected pool error:', error);
  if (error.code === 'PROTOCOL_CONNECTION_LOST') {
    console.error('Database connection was closed.');
  }
  if (error.code === 'PROTOCOL_ENQUEUE_AFTER_FATAL_ERROR') {
    console.error('Database had a fatal error.');
  }
  if (error.code === 'PROTOCOL_ENQUEUE_AFTER_FATAL_ERROR') {
    console.error('Database connection pool was destroyed.');
  }
});

module.exports = pool;
