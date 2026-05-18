-- ============================================
-- Order Management Database - Useful Queries
-- ============================================
-- This file contains common queries for development,
-- testing, and maintenance of the Order Management API

-- ============================================
-- TEST DATA - RESET & RELOAD
-- ============================================

-- Clear all data (use carefully!)
-- DELETE FROM audit_logs;
-- DELETE FROM order_items;
-- DELETE FROM orders;
-- DELETE FROM users;

-- ============================================
-- USER QUERIES
-- ============================================

-- Get all users
SELECT id, email, first_name, last_name, role, is_active, created_at 
FROM users 
ORDER BY created_at DESC;

-- Get user by email
SELECT * FROM users WHERE email = 'john.doe@example.com';

-- Get users by role
SELECT id, email, first_name, last_name, role 
FROM users 
WHERE role = 'customer' 
ORDER BY created_at DESC;

-- Get active users count
SELECT role, COUNT(*) as count 
FROM users 
WHERE is_active = true 
GROUP BY role;

-- Get users sorted by registration date
SELECT id, email, first_name, last_name, created_at 
FROM users 
ORDER BY created_at DESC 
LIMIT 10;

-- ============================================
-- ORDER QUERIES
-- ============================================

-- Get all orders with customer info
SELECT 
  o.id,
  o.order_number,
  u.email as customer_email,
  u.first_name,
  u.last_name,
  o.status,
  o.total_amount,
  o.created_at,
  o.updated_at
FROM orders o
LEFT JOIN users u ON o.user_id = u.id
ORDER BY o.created_at DESC;

-- Get orders by customer
SELECT 
  o.id,
  o.order_number,
  o.status,
  o.total_amount,
  o.created_at
FROM orders o
WHERE o.user_id = '550e8400-e29b-41d4-a716-446655440002'
ORDER BY o.created_at DESC;

-- Get orders by status
SELECT 
  o.order_number,
  o.status,
  o.total_amount,
  u.email,
  u.first_name,
  o.created_at
FROM orders o
LEFT JOIN users u ON o.user_id = u.id
WHERE o.status = 'pending'
ORDER BY o.created_at DESC;

-- Get recent orders (last 7 days)
SELECT 
  o.order_number,
  u.email,
  o.status,
  o.total_amount,
  o.created_at
FROM orders o
LEFT JOIN users u ON o.user_id = u.id
WHERE o.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
ORDER BY o.created_at DESC;

-- Get orders with item count
SELECT 
  o.id,
  o.order_number,
  o.status,
  COUNT(oi.id) as item_count,
  o.total_amount,
  o.created_at
FROM orders o
LEFT JOIN order_items oi ON o.id = oi.order_id
GROUP BY o.id, o.order_number, o.status, o.total_amount, o.created_at
ORDER BY o.created_at DESC;

-- Get high-value orders
SELECT 
  o.order_number,
  u.email,
  o.status,
  o.total_amount,
  o.created_at
FROM orders o
LEFT JOIN users u ON o.user_id = u.id
WHERE o.total_amount > 500
ORDER BY o.total_amount DESC;

-- ============================================
-- ORDER ITEMS QUERIES
-- ============================================

-- Get all items for an order
SELECT 
  product_name,
  product_sku,
  quantity,
  unit_price,
  total_price
FROM order_items
WHERE order_id = '660e8400-e29b-41d4-a716-446655440001'
ORDER BY created_at;

-- Get popular products (by order count)
SELECT 
  product_name,
  product_sku,
  COUNT(*) as times_ordered,
  SUM(quantity) as total_quantity,
  ROUND(SUM(total_price), 2) as revenue
FROM order_items
GROUP BY product_name, product_sku
ORDER BY times_ordered DESC;

-- Get products with low quantity orders
SELECT 
  product_name,
  COUNT(*) as count
FROM order_items
WHERE quantity = 1
GROUP BY product_name
ORDER BY count DESC;

-- ============================================
-- BUSINESS INTELLIGENCE QUERIES
-- ============================================

-- Total revenue
SELECT 
  ROUND(SUM(total_amount), 2) as total_revenue,
  COUNT(*) as total_orders,
  ROUND(AVG(total_amount), 2) as average_order_value
FROM orders;

-- Revenue by status
SELECT 
  status,
  COUNT(*) as order_count,
  ROUND(SUM(total_amount), 2) as total_revenue,
  ROUND(AVG(total_amount), 2) as avg_order_value
FROM orders
GROUP BY status
ORDER BY total_revenue DESC;

-- Revenue by payment method
SELECT 
  payment_method,
  COUNT(*) as order_count,
  ROUND(SUM(total_amount), 2) as total_revenue
FROM orders
GROUP BY payment_method
ORDER BY total_revenue DESC;

-- Revenue by country
SELECT 
  shipping_country,
  COUNT(*) as order_count,
  ROUND(SUM(total_amount), 2) as total_revenue
FROM orders
GROUP BY shipping_country
ORDER BY total_revenue DESC;

-- Orders by status distribution
SELECT 
  status,
  COUNT(*) as count,
  ROUND(100 * COUNT(*) / (SELECT COUNT(*) FROM orders), 1) as percentage
FROM orders
GROUP BY status
ORDER BY count DESC;

-- Customer spending summary
SELECT 
  u.email,
  u.first_name,
  u.last_name,
  COUNT(o.id) as total_orders,
  ROUND(SUM(o.total_amount), 2) as total_spent,
  ROUND(AVG(o.total_amount), 2) as avg_order_value,
  MAX(o.created_at) as last_order_date
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
GROUP BY u.id, u.email, u.first_name, u.last_name
HAVING COUNT(o.id) > 0
ORDER BY total_spent DESC;

-- Top customers
SELECT 
  u.email,
  u.first_name,
  u.last_name,
  COUNT(o.id) as total_orders,
  ROUND(SUM(o.total_amount), 2) as total_spent
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
GROUP BY u.id, u.email, u.first_name, u.last_name
ORDER BY total_spent DESC
LIMIT 10;

-- ============================================
-- AUDIT & TRACKING QUERIES
-- ============================================

-- Get change history for an order
SELECT 
  action,
  old_values,
  new_values,
  user_id,
  created_at
FROM audit_logs
WHERE entity_type = 'order' AND entity_id = '660e8400-e29b-41d4-a716-446655440001'
ORDER BY created_at DESC;

-- Get all actions by a user
SELECT 
  action,
  entity_type,
  entity_id,
  created_at
FROM audit_logs
WHERE user_id = '550e8400-e29b-41d4-a716-446655440001'
ORDER BY created_at DESC;

-- Get recent audit logs
SELECT 
  action,
  entity_type,
  user_id,
  ip_address,
  created_at
FROM audit_logs
ORDER BY created_at DESC
LIMIT 50;

-- ============================================
-- MAINTENANCE QUERIES
-- ============================================

-- Database size
SELECT 
  table_name,
  ROUND(((data_length + index_length) / 1024 / 1024), 2) as size_mb
FROM information_schema.tables
WHERE table_schema = 'order_management'
ORDER BY size_mb DESC;

-- Check for orphaned records (shouldn't happen with FK)
SELECT COUNT(*) as orphaned_orders
FROM orders o
LEFT JOIN users u ON o.user_id = u.id
WHERE u.id IS NULL;

-- Check for duplicate order numbers
SELECT order_number, COUNT(*) as count
FROM orders
GROUP BY order_number
HAVING COUNT(*) > 1;

-- Get orders without items
SELECT 
  o.id,
  o.order_number,
  o.status,
  COUNT(oi.id) as item_count
FROM orders o
LEFT JOIN order_items oi ON o.id = oi.order_id
GROUP BY o.id, o.order_number, o.status
HAVING COUNT(oi.id) = 0;

-- Find inactive users
SELECT 
  id, email, first_name, last_name, created_at
FROM users
WHERE is_active = false
ORDER BY created_at DESC;

-- ============================================
-- PERFORMANCE QUERIES
-- ============================================

-- Check if indexes are being used
EXPLAIN 
SELECT * FROM orders 
WHERE user_id = '550e8400-e29b-41d4-a716-446655440002' 
AND status = 'pending';

-- Slow orders to fetch
EXPLAIN 
SELECT 
  o.order_number,
  COUNT(oi.id) as items
FROM orders o
LEFT JOIN order_items oi ON o.id = oi.order_id
GROUP BY o.id, o.order_number;

-- ============================================
-- DATA CLEANUP QUERIES
-- ============================================

-- Archive old orders (not deleted, just marked)
-- UPDATE orders SET status = 'archived' 
-- WHERE created_at < DATE_SUB(NOW(), INTERVAL 1 YEAR) 
-- AND status = 'delivered';

-- Remove old audit logs
-- DELETE FROM audit_logs 
-- WHERE created_at < DATE_SUB(NOW(), INTERVAL 6 MONTH);

-- Deactivate users with no orders
-- UPDATE users SET is_active = false
-- WHERE id NOT IN (SELECT DISTINCT user_id FROM orders)
-- AND role = 'customer'
-- AND created_at < DATE_SUB(NOW(), INTERVAL 1 YEAR);

-- ============================================
-- EXPORT QUERIES
-- ============================================

-- Export orders to CSV format
SELECT 
  o.id,
  o.order_number,
  u.email,
  u.first_name,
  u.last_name,
  o.status,
  o.total_amount,
  o.payment_method,
  o.created_at,
  o.updated_at
FROM orders o
LEFT JOIN users u ON o.user_id = u.id
INTO OUTFILE '/tmp/orders_export.csv'
FIELDS TERMINATED BY ','
ENCLOSED BY '"'
LINES TERMINATED BY '\n';

-- ============================================
-- TESTING SCENARIOS
-- ============================================

-- Scenario: Test order creation (new order with 0 items)
-- INSERT INTO orders (id, user_id, order_number, status, total_amount, shipping_address, shipping_city, shipping_zip, shipping_country, payment_method)
-- VALUES (UUID(), '550e8400-e29b-41d4-a716-446655440002', 'TEST-001', 'pending', 0, 'Test Address', 'Test City', '00000', 'Test Country', 'credit_card');

-- Scenario: Test order update
-- UPDATE orders SET status = 'confirmed' WHERE order_number = 'ORD-001-2026';

-- Scenario: Test cascading delete
-- DELETE FROM users WHERE id = '550e8400-e29b-41d4-a716-446655440003';

-- ============================================
-- USEFUL VIEW QUERIES
-- ============================================

-- Use the pre-built views
SELECT * FROM v_user_order_summary;
SELECT * FROM v_order_details;

-- View specific user summary
SELECT * FROM v_user_order_summary 
WHERE email = 'john.doe@example.com';

-- View orders with details
SELECT * FROM v_order_details 
WHERE status = 'pending';
