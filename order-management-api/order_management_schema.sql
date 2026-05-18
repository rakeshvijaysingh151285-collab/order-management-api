-- ============================================
-- Order Management Database Schema
-- Created: 2026-04-14
-- ============================================

-- Create Database
CREATE DATABASE IF NOT EXISTS order_management;
USE order_management;

-- ============================================
-- USERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) PRIMARY KEY COMMENT 'UUID primary key',
  email VARCHAR(255) NOT NULL UNIQUE COMMENT 'User email address',
  password_hash VARCHAR(255) NOT NULL COMMENT 'Hashed password (PBKDF2)',
  first_name VARCHAR(100) COMMENT 'User first name',
  last_name VARCHAR(100) COMMENT 'User last name',
  phone VARCHAR(20) COMMENT 'User phone number',
  role ENUM('admin', 'customer', 'manager') DEFAULT 'customer' COMMENT 'User role for access control',
  is_active BOOLEAN DEFAULT true COMMENT 'Account active status',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Account creation time',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Last update time',
  
  -- Indexes for performance
  INDEX idx_email (email) COMMENT 'Fast email lookup',
  INDEX idx_role (role) COMMENT 'Filter by role',
  INDEX idx_created_at (created_at) COMMENT 'Sort by creation date',
  
  ENGINE=InnoDB,
  DEFAULT CHARSET=utf8mb4,
  COLLATE=utf8mb4_unicode_ci,
  COMMENT='User accounts and authentication data'
);

-- ============================================
-- ORDERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS orders (
  id VARCHAR(36) PRIMARY KEY COMMENT 'UUID primary key',
  user_id VARCHAR(36) NOT NULL COMMENT 'Foreign key to users table',
  order_number VARCHAR(50) NOT NULL UNIQUE COMMENT 'Human-readable order number',
  status ENUM('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled') 
    DEFAULT 'pending' COMMENT 'Current order status',
  total_amount DECIMAL(10, 2) NOT NULL COMMENT 'Total order amount in USD',
  shipping_address VARCHAR(255) NOT NULL COMMENT 'Street address for shipping',
  shipping_city VARCHAR(100) NOT NULL COMMENT 'City for shipping',
  shipping_state VARCHAR(100) COMMENT 'State/Province for shipping',
  shipping_zip VARCHAR(20) COMMENT 'Postal code for shipping',
  shipping_country VARCHAR(100) NOT NULL COMMENT 'Country for shipping',
  payment_method ENUM('credit_card', 'debit_card', 'paypal', 'bank_transfer') NOT NULL COMMENT 'Payment method',
  notes TEXT COMMENT 'Special instructions or notes',
  shipped_at TIMESTAMP NULL COMMENT 'When order was shipped',
  delivered_at TIMESTAMP NULL COMMENT 'When order was delivered',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Order creation time',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Last update time',
  
  -- Foreign Key
  CONSTRAINT fk_orders_user_id 
    FOREIGN KEY (user_id) REFERENCES users(id) 
    ON DELETE CASCADE ON UPDATE CASCADE
    COMMENT 'Delete orders when user deleted',
  
  -- Indexes for performance
  INDEX idx_user_id (user_id) COMMENT 'Get user orders quickly',
  INDEX idx_order_number (order_number) COMMENT 'Find by order number',
  INDEX idx_status (status) COMMENT 'Filter by status',
  INDEX idx_created_at (created_at) COMMENT 'Sort by creation date',
  INDEX idx_user_status (user_id, status) COMMENT 'User orders by status',
  
  ENGINE=InnoDB,
  DEFAULT CHARSET=utf8mb4,
  COLLATE=utf8mb4_unicode_ci,
  COMMENT='Customer orders'
);

-- ============================================
-- ORDER_ITEMS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS order_items (
  id VARCHAR(36) PRIMARY KEY COMMENT 'UUID primary key',
  order_id VARCHAR(36) NOT NULL COMMENT 'Foreign key to orders table',
  product_name VARCHAR(255) NOT NULL COMMENT 'Product name',
  product_sku VARCHAR(100) COMMENT 'Product SKU for inventory tracking',
  quantity INT NOT NULL COMMENT 'Quantity ordered',
  unit_price DECIMAL(10, 2) NOT NULL COMMENT 'Price per unit',
  total_price DECIMAL(10, 2) NOT NULL COMMENT 'Quantity * unit_price',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Item creation time',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Last update time',
  
  -- Constraints
  CONSTRAINT chk_quantity CHECK (quantity > 0) COMMENT 'Quantity must be positive',
  
  -- Foreign Key
  CONSTRAINT fk_order_items_order_id 
    FOREIGN KEY (order_id) REFERENCES orders(id) 
    ON DELETE CASCADE ON UPDATE CASCADE
    COMMENT 'Delete items when order deleted',
  
  -- Indexes for performance
  INDEX idx_order_id (order_id) COMMENT 'Get items for order',
  INDEX idx_product_sku (product_sku) COMMENT 'Find by product SKU',
  
  ENGINE=InnoDB,
  DEFAULT CHARSET=utf8mb4,
  COLLATE=utf8mb4_unicode_ci,
  COMMENT='Individual items within orders'
);

-- ============================================
-- AUDIT_LOGS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS audit_logs (
  id VARCHAR(36) PRIMARY KEY COMMENT 'UUID primary key',
  user_id VARCHAR(36) COMMENT 'User who made the change',
  action VARCHAR(100) NOT NULL COMMENT 'Action performed (CREATE, UPDATE, DELETE, etc)',
  entity_type VARCHAR(50) NOT NULL COMMENT 'Type of entity affected (order, user, etc)',
  entity_id VARCHAR(36) NOT NULL COMMENT 'ID of affected entity',
  old_values JSON COMMENT 'Previous values (before change)',
  new_values JSON COMMENT 'New values (after change)',
  ip_address VARCHAR(45) COMMENT 'IP address of requester',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'When action occurred',
  
  -- Foreign Key (optional, don't cascade delete)
  CONSTRAINT fk_audit_logs_user_id 
    FOREIGN KEY (user_id) REFERENCES users(id) 
    ON DELETE SET NULL ON UPDATE CASCADE
    COMMENT 'Keep audit logs even if user deleted',
  
  -- Indexes for performance
  INDEX idx_user_id (user_id) COMMENT 'Find changes by user',
  INDEX idx_entity_id (entity_id) COMMENT 'Find history for entity',
  INDEX idx_entity_type_id (entity_type, entity_id) COMMENT 'Find entity history',
  INDEX idx_created_at (created_at) COMMENT 'Sort by timestamp',
  INDEX idx_action (action) COMMENT 'Filter by action type',
  
  ENGINE=InnoDB,
  DEFAULT CHARSET=utf8mb4,
  COLLATE=utf8mb4_unicode_ci,
  COMMENT='Audit trail for all changes'
);

-- ============================================
-- VIEWS (Optional - for convenience)
-- ============================================

-- View: User Order Summary
CREATE OR REPLACE VIEW v_user_order_summary AS
SELECT 
  u.id,
  u.email,
  u.first_name,
  u.last_name,
  COUNT(o.id) as total_orders,
  SUM(o.total_amount) as total_spent,
  MAX(o.created_at) as last_order_date,
  SUM(CASE WHEN o.status = 'delivered' THEN 1 ELSE 0 END) as delivered_orders,
  SUM(CASE WHEN o.status = 'pending' THEN 1 ELSE 0 END) as pending_orders
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
GROUP BY u.id, u.email, u.first_name, u.last_name;

-- View: Order Details with Item Count
CREATE OR REPLACE VIEW v_order_details AS
SELECT 
  o.id,
  o.order_number,
  o.status,
  o.total_amount,
  COUNT(oi.id) as item_count,
  u.email as customer_email,
  u.first_name,
  u.last_name,
  o.created_at,
  o.updated_at
FROM orders o
LEFT JOIN order_items oi ON o.id = oi.order_id
LEFT JOIN users u ON o.user_id = u.id
GROUP BY o.id, o.order_number, o.status, o.total_amount, u.email, u.first_name, u.last_name, o.created_at, o.updated_at;

-- ============================================
-- SAMPLE DATA (Optional - for testing)
-- ============================================

-- Sample Users
INSERT INTO users (id, email, password_hash, first_name, last_name, phone, role, is_active) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'admin@example.com', 'hash1', 'Admin', 'User', '+1-234-567-8900', 'admin', true),
('550e8400-e29b-41d4-a716-446655440002', 'john.doe@example.com', 'hash2', 'John', 'Doe', '+1-234-567-8901', 'customer', true),
('550e8400-e29b-41d4-a716-446655440003', 'jane.smith@example.com', 'hash3', 'Jane', 'Smith', '+1-234-567-8902', 'customer', true),
('550e8400-e29b-41d4-a716-446655440004', 'manager@example.com', 'hash4', 'Manager', 'User', '+1-234-567-8903', 'manager', true);

-- Sample Orders
INSERT INTO orders (id, user_id, order_number, status, total_amount, shipping_address, shipping_city, shipping_state, shipping_zip, shipping_country, payment_method, notes, created_at) VALUES
('660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440002', 'ORD-001-2026', 'delivered', 299.99, '123 Main St', 'New York', 'NY', '10001', 'USA', 'credit_card', 'Delivered successfully', NOW() - INTERVAL 30 DAY),
('660e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440002', 'ORD-002-2026', 'shipped', 149.99, '123 Main St', 'New York', 'NY', '10001', 'USA', 'paypal', 'In transit', NOW() - INTERVAL 5 DAY),
('660e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440003', 'ORD-003-2026', 'pending', 599.97, '456 Park Ave', 'Los Angeles', 'CA', '90001', 'USA', 'debit_card', 'Awaiting payment confirmation', NOW() - INTERVAL 2 DAY),
('660e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440002', 'ORD-004-2026', 'confirmed', 79.98, '123 Main St', 'New York', 'NY', '10001', 'USA', 'credit_card', NULL, NOW());

-- Sample Order Items
INSERT INTO order_items (id, order_id, product_name, product_sku, quantity, unit_price, total_price) VALUES
('770e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440001', 'Laptop Computer', 'LAPTOP-001', 1, 299.99, 299.99),
('770e8400-e29b-41d4-a716-446655440002', '660e8400-e29b-41d4-a716-446655440002', 'Wireless Mouse', 'MOUSE-001', 1, 29.99, 29.99),
('770e8400-e29b-41d4-a716-446655440003', '660e8400-e29b-41d4-a716-446655440002', 'USB-C Cable', 'CABLE-001', 4, 9.99, 39.96),
('770e8400-e29b-41d4-a716-446655440004', '660e8400-e29b-41d4-a716-446655440002', 'Keyboard', 'KEYBOARD-001', 1, 79.96, 79.96),
('770e8400-e29b-41d4-a716-446655440005', '660e8400-e29b-41d4-a716-446655440003', 'Monitor 27"', 'MONITOR-001', 2, 299.98, 599.96),
('770e8400-e29b-41d4-a716-446655440006', '660e8400-e29b-41d4-a716-446655440004', 'Screen Protector', 'PROTECTOR-001', 2, 39.99, 79.98);

-- Sample Audit Logs
INSERT INTO audit_logs (id, user_id, action, entity_type, entity_id, new_values, ip_address, created_at) VALUES
('880e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'CREATE', 'order', '660e8400-e29b-41d4-a716-446655440001', '{"status": "pending"}', '192.168.1.100', NOW() - INTERVAL 30 DAY),
('880e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440001', 'UPDATE', 'order', '660e8400-e29b-41d4-a716-446655440001', '{"status": "delivered"}', '192.168.1.101', NOW() - INTERVAL 25 DAY);

-- ============================================
-- DATABASE STATISTICS
-- ============================================
-- Users: 4
-- Orders: 4
-- Order Items: 6
-- Audit Logs: 2

-- ============================================
-- IMPORTANT NOTES
-- ============================================
-- 1. This schema uses InnoDB for transaction support
-- 2. All IDs are UUIDs (VARCHAR(36))
-- 3. Timestamps use CURRENT_TIMESTAMP for automatic values
-- 4. Foreign keys use CASCADE DELETE for data integrity
-- 5. Indexes are optimized for common queries
-- 6. Views are provided for convenient data access
-- 7. Sample data is included for testing

-- To import this file:
-- mysql -u root -p < order_management_schema.sql
-- OR from MySQL client:
-- source /path/to/order_management_schema.sql;

-- To verify tables:
-- USE order_management;
-- SHOW TABLES;
-- DESCRIBE users;
-- DESCRIBE orders;
-- DESCRIBE order_items;
-- DESCRIBE audit_logs;

-- To check views:
-- SELECT * FROM v_user_order_summary;
-- SELECT * FROM v_order_details;
