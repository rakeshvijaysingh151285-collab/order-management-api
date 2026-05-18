/**
 * Order Service
 * 
 * Key Concepts:
 * - Business logic separation from controllers
 * - Async/await for database operations
 * - Database transactions
 * - Data transformation
 */

const { v4: uuidv4 } = require('uuid');
const pool = require('../database/connection');
const { errors } = require('../middleware/errorHandler');

class OrderService {
  /**
   * Create a new order with items
   * Demonstrates: Transaction handling, async/await
   */
  static async createOrder(userId, orderData) {
    let connection;
    
    try {
      connection = await pool.getConnection();
      
      // Start transaction
      await connection.beginTransaction();

      const orderId = uuidv4();
      const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

      // Calculate total from items
      const itemsTotal = orderData.items.reduce((sum, item) => 
        sum + (item.quantity * item.unit_price), 0
      );

      if (Math.abs(itemsTotal - orderData.total_amount) > 0.01) {
        throw errors.badRequest('Total amount does not match items', 'AMOUNT_MISMATCH');
      }

      // Insert order
      const [orderResult] = await connection.query(
        `INSERT INTO orders (
          id, user_id, order_number, status, total_amount,
          shipping_address, shipping_city, shipping_state,
          shipping_zip, shipping_country, payment_method, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          userId,
          orderNumber,
          'pending',
          orderData.total_amount,
          orderData.shipping_address,
          orderData.shipping_city,
          orderData.shipping_state || null,
          orderData.shipping_zip,
          orderData.shipping_country,
          orderData.payment_method,
          orderData.notes || null
        ]
      );

      // Insert order items
      for (const item of orderData.items) {
        const itemId = uuidv4();
        const itemTotal = item.quantity * item.unit_price;

        await connection.query(
          `INSERT INTO order_items (
            id, order_id, product_name, product_sku,
            quantity, unit_price, total_price
          ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            itemId,
            orderId,
            item.product_name,
            item.product_sku || null,
            item.quantity,
            item.unit_price,
            itemTotal
          ]
        );
      }

      // Commit transaction
      await connection.commit();

      // Log audit
      await this.logAudit(connection, userId, 'CREATE', 'order', orderId, null, orderData);

      return {
        id: orderId,
        order_number: orderNumber,
        status: 'pending',
        ...orderData,
        created_at: new Date()
      };

    } catch (error) {
      // Rollback on error
      if (connection) {
        await connection.rollback();
      }
      throw error;
    } finally {
      if (connection) {
        connection.release();
      }
    }
  }

  /**
   * Get all orders for a user with pagination
   */
  static async getOrdersByUser(userId, page = 1, limit = 10) {
    try {
      const offset = (page - 1) * limit;

      // Get total count
      const [[{ total }]] = await pool.query(
        'SELECT COUNT(*) as total FROM orders WHERE user_id = ?',
        [userId]
      );

      // Get paginated orders
      const [orders] = await pool.query(
        `SELECT * FROM orders 
         WHERE user_id = ? 
         ORDER BY created_at DESC 
         LIMIT ? OFFSET ?`,
        [userId, limit, offset]
      );

      // Get items for each order
      const ordersWithItems = await Promise.all(
        orders.map(async (order) => ({
          ...order,
          items: await this.getOrderItems(order.id)
        }))
      );

      return {
        data: ordersWithItems,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      };

    } catch (error) {
      throw error;
    }
  }

  /**
   * Get single order by ID with authorization check
   */
  static async getOrderById(orderId, userId) {
    try {
      const [[order]] = await pool.query(
        'SELECT * FROM orders WHERE id = ?',
        [orderId]
      );

      if (!order) {
        throw errors.notFound('Order not found');
      }

      // Check if user owns this order
      if (order.user_id !== userId) {
        throw errors.forbidden('You do not have access to this order');
      }

      // Get order items
      order.items = await this.getOrderItems(orderId);

      return order;

    } catch (error) {
      throw error;
    }
  }

  /**
   * Get items for an order
   */
  static async getOrderItems(orderId) {
    try {
      const [items] = await pool.query(
        'SELECT id, product_name, product_sku, quantity, unit_price, total_price FROM order_items WHERE order_id = ?',
        [orderId]
      );
      return items;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update order status
   */
  static async updateOrderStatus(orderId, userId, status) {
    let connection;
    
    try {
      // Get current order
      const order = await this.getOrderById(orderId, userId);
      const oldData = { status: order.status };

      connection = await pool.getConnection();
      await connection.beginTransaction();

      // Determine timestamp fields to update
      const updateFields = { status };
      if (status === 'shipped' && !order.shipped_at) {
        updateFields.shipped_at = new Date();
      }
      if (status === 'delivered' && !order.delivered_at) {
        updateFields.delivered_at = new Date();
      }

      // Build dynamic query
      const setClause = Object.keys(updateFields)
        .map(key => `${key} = ?`)
        .join(', ');
      const values = [...Object.values(updateFields), orderId];

      await connection.query(
        `UPDATE orders SET ${setClause} WHERE id = ?`,
        values
      );

      await connection.commit();

      // Log audit
      await this.logAudit(connection, userId, 'UPDATE', 'order', orderId, oldData, updateFields);

      return { success: true, message: `Order status updated to ${status}` };

    } catch (error) {
      if (connection) {
        await connection.rollback();
      }
      throw error;
    } finally {
      if (connection) {
        connection.release();
      }
    }
  }

  /**
   * Delete order (soft delete or hard delete)
   */
  static async deleteOrder(orderId, userId) {
    let connection;
    
    try {
      const order = await this.getOrderById(orderId, userId);

      connection = await pool.getConnection();
      await connection.beginTransaction();

      // Delete order items first (foreign key constraint)
      await connection.query(
        'DELETE FROM order_items WHERE order_id = ?',
        [orderId]
      );

      // Delete order
      await connection.query(
        'DELETE FROM orders WHERE id = ?',
        [orderId]
      );

      await connection.commit();

      // Log audit
      await this.logAudit(connection, userId, 'DELETE', 'order', orderId, order, null);

      return { success: true, message: 'Order deleted successfully' };

    } catch (error) {
      if (connection) {
        await connection.rollback();
      }
      throw error;
    } finally {
      if (connection) {
        connection.release();
      }
    }
  }

  /**
   * Log audit trail
   */
  static async logAudit(connection, userId, action, entityType, entityId, oldValues, newValues) {
    try {
      const auditId = uuidv4();
      await connection.query(
        `INSERT INTO audit_logs (id, user_id, action, entity_type, entity_id, old_values, new_values)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          auditId,
          userId,
          action,
          entityType,
          entityId,
          oldValues ? JSON.stringify(oldValues) : null,
          newValues ? JSON.stringify(newValues) : null
        ]
      );
    } catch (error) {
      console.error('Error logging audit:', error);
      // Don't throw, just log
    }
  }
}

module.exports = OrderService;
