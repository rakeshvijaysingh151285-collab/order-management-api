/**
 * Authentication Routes
 */

const express = require('express');
const router = express.Router();
const { validate, authSchemas } = require('../middleware/validation');
const { asyncWrapper, errors } = require('../middleware/errorHandler');
const { authenticateToken } = require('../middleware/auth');
const AuthService = require('../services/authService');

/**
 * POST /api/auth/register
 * Register a new user
 */
router.post('/register',
  validate(authSchemas.register),
  asyncWrapper(async (req, res) => {
    const result = await AuthService.register(req.body);

    res.status(201).json({
      success: true,
      ...result
    });
  })
);

/**
 * POST /api/auth/login
 * Login user
 */
router.post('/login',
  validate(authSchemas.login),
  asyncWrapper(async (req, res) => {
    const result = await AuthService.login(req.body.email, req.body.password);

    res.status(200).json({
      success: true,
      ...result
    });
  })
);

/**
 * POST /api/auth/refresh
 * Refresh JWT token
 */
router.post('/refresh',
  authenticateToken,
  asyncWrapper(async (req, res) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      throw errors.unauthorized('Token required');
    }

    const result = await AuthService.refreshToken(token);

    res.status(200).json({
      success: true,
      ...result
    });
  })
);

/**
 * GET /api/auth/me
 * Get current user profile
 */
router.get('/me',
  authenticateToken,
  asyncWrapper(async (req, res) => {
    res.status(200).json({
      success: true,
      user: req.user
    });
  })
);

/**
 * POST /api/auth/logout
 * Logout (mostly for client-side token removal, JWT is stateless)
 */
router.post('/logout',
  authenticateToken,
  asyncWrapper(async (req, res) => {
    // In production, you might invalidate the token in a blacklist
    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  })
);

module.exports = router;
