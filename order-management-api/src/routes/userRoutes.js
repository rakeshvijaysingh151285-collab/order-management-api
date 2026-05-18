/**
 * User Routes (for admin/manager operations)
 */

const express = require('express');
const router = express.Router();
const { asyncWrapper, errors } = require('../middleware/errorHandler');
const { authenticateToken, authorize } = require('../middleware/auth');
const pool = require('../database/connection');

/**
 * GET /api/users/profile
 * Get current user's profile
 */
router.get('/profile',
  authenticateToken,
  asyncWrapper(async (req, res) => {
    const [[user]] = await pool.query(
      'SELECT id, email, first_name, last_name, phone, role, is_active, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    if (!user) {
      throw errors.notFound('User not found');
    }

    res.status(200).json({
      success: true,
      data: user
    });
  })
);

/**
 * ADMIN ONLY: GET /api/users
 * Get all users (paginated)
 */
router.get('/',
  authenticateToken,
  authorize('admin'),
  asyncWrapper(async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const [[{ total }]] = await pool.query(
      'SELECT COUNT(*) as total FROM users'
    );

    const [users] = await pool.query(
      `SELECT id, email, first_name, last_name, phone, role, is_active, created_at 
       FROM users 
       ORDER BY created_at DESC 
       LIMIT ? OFFSET ?`,
      [limit, offset]
    );

    res.status(200).json({
      success: true,
      data: users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  })
);

/**
 * ADMIN ONLY: PATCH /api/users/:userId/role
 * Change user role
 */
router.patch('/:userId/role',
  authenticateToken,
  authorize('admin'),
  asyncWrapper(async (req, res) => {
    const validRoles = ['customer', 'manager', 'admin'];
    
    if (!req.body.role || !validRoles.includes(req.body.role)) {
      throw errors.badRequest('Invalid role provided');
    }

    const [[user]] = await pool.query(
      'SELECT id FROM users WHERE id = ?',
      [req.params.userId]
    );

    if (!user) {
      throw errors.notFound('User not found');
    }

    await pool.query(
      'UPDATE users SET role = ? WHERE id = ?',
      [req.body.role, req.params.userId]
    );

    res.status(200).json({
      success: true,
      message: 'User role updated successfully'
    });
  })
);

module.exports = router;
