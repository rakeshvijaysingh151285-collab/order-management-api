/**
 * Main Entry Point
 * Order Management API
 * 
 * Key Concepts Covered:
 * - Async/Await for non-blocking I/O
 * - Event loop & error handling
 * - Environment variables management
 * - Express.js setup with middleware
 * - Security headers with Helmet
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

// Import route handlers
const authRoutes = require('./routes/authRoutes');
const orderRoutes = require('./routes/orderRoutes');
const userRoutes = require('./routes/userRoutes');

// Import middleware
const errorHandler = require('./middleware/errorHandler');
const authenticateToken = require('./middleware/auth');

// Import database connection
const pool = require('./database/connection');

const app = express();
const PORT = process.env.PORT || 5000;

// ============ SECURITY MIDDLEWARE ============
app.use(helmet()); // Secure HTTP headers
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// ============ RATE LIMITING ============
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

app.use(limiter);

// ============ BODY PARSER MIDDLEWARE ============
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// ============ LOGGING MIDDLEWARE ============
app.use(morgan('combined'));

// ============ HEALTH CHECK ENDPOINT ============
app.get('/health', (req, res) => {
  res.status(200).json({
    message: 'API is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// ============ API ROUTES ============
app.use('/api/auth', authRoutes);
app.use('/api/orders', authenticateToken, orderRoutes); // Protected route
app.use('/api/users', authenticateToken, userRoutes);   // Protected route

// ============ 404 HANDLER ============
app.use((req, res) => {
  res.status(404).json({
    error: 'Route not found',
    path: req.path,
    method: req.method
  });
});

// ============ ERROR HANDLER MIDDLEWARE ============
app.use(errorHandler);

// ============ GRACEFUL SHUTDOWN ============
process.on('SIGTERM', async () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  
  try {
    // Close database connections
    await pool.end();
    console.log('Database connections closed');
    
    // Close server
    server.close(() => {
      console.log('Server closed');
      process.exit(0);
    });
  } catch (error) {
    console.error('Error during graceful shutdown:', error);
    process.exit(1);
  }
});

// ============ START SERVER ============
const server = app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════╗
║  Order Management API is running on port ${PORT}  ║
║  Environment: ${process.env.NODE_ENV || 'development'}          ║
║  Database: ${process.env.DB_HOST}:${process.env.DB_PORT}           ║
╚═══════════════════════════════════════════════╝
  `);
});

// ============ UNHANDLED REJECTION HANDLER ============
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  // Send error to logging service in production
});

module.exports = app;
