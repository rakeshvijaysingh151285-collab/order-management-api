/**
 * Order Routes
 * 
 * Key Concepts:
 * - Route organization
 * - Separate concerns (routes from business logic)
 * - Input validation
 * - Error handling with async wrapper
 */

const express = require('express');
const router = express.Router();
const { validate, orderSchemas } = require('../middleware/validation');
const { asyncWrapper, errors } = require('../middleware/errorHandler');
const { authorize } = require('../middleware/auth');
const OrderService = require('../services/orderService');

/**
 * GET /api/orders
 * Get all orders for authenticated user with pagination
 * Query params: page (default: 1), limit (default: 10)
 */
router.get('/', asyncWrapper(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;

  if (page < 1 || limit < 1 || limit > 100) {
    throw errors.badRequest('Invalid pagination parameters');
  }

  const result = await OrderService.getOrdersByUser(req.user.id, page, limit);

  res.status(200).json({
    success: true,
    ...result
  });
}));

/**
 * POST /api/orders
 * Create new order with items
 * Body: order details and items array
 */
router.post('/', 
  validate(orderSchemas.create),
  asyncWrapper(async (req, res) => {
    const order = await OrderService.createOrder(req.user.id, req.body);

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: order
    });
  })
);

/**
 * GET /api/orders/:orderId
 * Get single order details
 */
router.get('/:orderId', asyncWrapper(async (req, res) => {
  const order = await OrderService.getOrderById(req.params.orderId, req.user.id);

  res.status(200).json({
    success: true,
    data: order
  });
}));

/**
 * PUT /api/orders/:orderId
 * Update order details (only certain fields can be updated)
 */
router.put('/:orderId',
  validate(orderSchemas.update),
  asyncWrapper(async (req, res) => {
    const [[order]] = await require('../database/connection').query(
      'SELECT * FROM orders WHERE id = ?',
      [req.params.orderId]
    );

    if (!order) {
      throw errors.notFound('Order not found');
    }

    if (order.user_id !== req.user.id) {
      throw errors.forbidden('You do not have permission to update this order');
    }

    // Prevent updating certain fields
    if (req.body.status && req.body.status !== order.status) {
      throw errors.badRequest('Use PATCH endpoint to update order status');
    }

    // Update order
    const updateFields = Object.keys(req.body)
      .map(key => `${key} = ?`)
      .join(', ');
    const values = [...Object.values(req.body), req.params.orderId];

    await require('../database/connection').query(
      `UPDATE orders SET ${updateFields} WHERE id = ?`,
      values
    );

    // Get updated order
    const updatedOrder = await OrderService.getOrderById(req.params.orderId, req.user.id);

    res.status(200).json({
      success: true,
      message: 'Order updated successfully',
      data: updatedOrder
    });
  })
);

/**
 * PATCH /api/orders/:orderId/status
 * Update only the order status
 */
router.patch('/:orderId/status',
  validate(orderSchemas.updateStatus),
  asyncWrapper(async (req, res) => {
    const result = await OrderService.updateOrderStatus(
      req.params.orderId,
      req.user.id,
      req.body.status
    );

    res.status(200).json({
      success: true,
      ...result
    });
  })
);

/**
 * DELETE /api/orders/:orderId
 * Delete an order
 */
router.delete('/:orderId', asyncWrapper(async (req, res) => {
  const result = await OrderService.deleteOrder(req.params.orderId, req.user.id);

  res.status(200).json({
    success: true,
    ...result
  });
}));

/**
 * ADMIN ONLY: GET /api/orders/admin/all
 * Get all orders in the system (admin endpoint)
 */
router.get('/admin/all', 
  authorize('admin', 'manager'),
  asyncWrapper(async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const status = req.query.status; // Optional filter

    const offset = (page - 1) * limit;

    let query = 'SELECT COUNT(*) as total FROM orders';
    let filterQuery = 'SELECT * FROM orders WHERE 1=1';

    if (status) {
      query += ' WHERE status = ?';
      filterQuery += ' AND status = ?';
    }

    const params = status ? [status] : [];

    const [[{ total }]] = await require('../database/connection').query(
      query,
      params
    );

    const [orders] = await require('../database/connection').query(
      `${filterQuery} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    res.status(200).json({
      success: true,
      data: orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  })
);

module.exports = router;
