/**
 * Quick Reference Guide
 * All JavaScript & Node.js Concepts in This Project
 */

// ============================================
// 1. CLOSURES
// ============================================
// A function that returns a function with access to outer scope
const createMultiplier = (factor) => {
  return (num) => num * factor; // Closure over 'factor'
};

const double = createMultiplier(2);
console.log(double(5)); // 10

// Used in: middleware/validation.js (validate function)


// ============================================
// 2. PROMISES & ASYNC/AWAIT
// ============================================
// Old Promise approach
function fetchUserPromise(id) {
  return new Promise((resolve, reject) => {
    setTimeout(() => resolve({ id, name: 'John' }), 1000);
  });
}

// Modern Async/Await approach (preferred)
async function fetchUserAsync(id) {
  try {
    // Simulates database query
    const user = await new Promise(resolve => 
      setTimeout(() => resolve({ id, name: 'John' }), 1000)
    );
    return user;
  } catch (error) {
    console.error('Error fetching user:', error);
    throw error;
  }
}

// Used throughout: All database operations


// ============================================
// 3. EVENT LOOP & NON-BLOCKING I/O
// ============================================
// JavaScript's single-threaded event loop handles concurrency:

console.log('Start');

setTimeout(() => console.log('Callback 1'), 0); // Goes to Macrotask queue
Promise.resolve().then(() => console.log('Promise')); // Goes to Microtask queue
setTimeout(() => console.log('Callback 2'), 0);

console.log('End');

// Output:
// Start
// End
// Promise
// Callback 1
// Callback 2

// Node.js uses this for handling multiple requests without blocking


// ============================================
// 4. ES6+ FEATURES
// ============================================

// Arrow Functions
const add = (a, b) => a + b;

// Destructuring
const user = { id: 1, name: 'John', email: 'john@example.com' };
const { id, name } = user;

// Template Literals
const message = `User ${name} has ID ${id}`;

// Spread Operator
const array1 = [1, 2, 3];
const array2 = [...array1, 4, 5]; // [1, 2, 3, 4, 5]

// Default Parameters
const greet = (name = 'Guest') => `Hello, ${name}!`;

// Const/Let (Block scope)
for (let i = 0; i < 3; i++) {
  // i is only available in this block
}


// ============================================
// 5. MODULES (CommonJS)
// ============================================
// Exporting
module.exports = {
  createOrder,
  updateOrder,
  deleteOrder
};

// Importing
const { createOrder } = require('./orderService');


// ============================================
// 6. OBJECT-ORIENTED PROGRAMMING (Classes)
// ============================================
class OrderService {
  constructor(databasePool) {
    this.pool = databasePool;
  }

  async createOrder(userId, orderData) {
    // Business logic
  }

  static async getOrderById(orderId) {
    // Static method - called on class, not instance
  }
}

// Usage
const service = new OrderService(pool);
await service.createOrder(userId, data);


// ============================================
// 7. HIGHER-ORDER FUNCTIONS
// ============================================
// A function that takes/returns functions

const asyncWrapper = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// Usage
router.get('/orders', asyncWrapper(async (req, res) => {
  const orders = await OrderService.getOrders();
  res.json(orders);
}));


// ============================================
// 8. ERROR HANDLING
// ============================================

// Try-Catch-Finally
async function processOrder(orderId) {
  try {
    const order = await getOrder(orderId);
    await saveOrder(order);
  } catch (error) {
    console.error('Processing error:', error);
    // Handle error
  } finally {
    // Cleanup code (always runs)
  }
}

// Custom Error Class
class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
  }
}

// Throwing errors
if (!userData.email) {
  throw new ValidationError('Email is required');
}


// ============================================
// 9. MIDDLEWARE PATTERN
// ============================================
// Middleware is a function that processes requests

const loggingMiddleware = (req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next(); // Pass control to next middleware
};

// Stacking middleware
app.use(loggingMiddleware);
app.use(express.json());
app.use(authenticateToken);
app.use(errorHandler);

// Request flows through each middleware in order


// ============================================
// 10. DEPENDENCY INJECTION
// ============================================
// Pass dependencies instead of hardcoding them

// Without DI (tight coupling)
class OrderService {
  constructor() {
    this.database = require('./database'); // Hard-coded dependency
  }
}

// With DI (loose coupling)
class OrderService {
  constructor(database) {
    this.database = database; // Injected dependency
  }
}

// Usage
const service = new OrderService(pool);


// ============================================
// 11. DATABASE CONCEPTS
// ============================================

// Connection Pooling
const pool = mysql.createPool({
  connectionLimit: 10, // Reusable connections
  waitForConnections: true
});

// Parameterized Queries (Prevent SQL Injection)
const query = 'SELECT * FROM users WHERE id = ? AND email = ?';
const [results] = await pool.query(query, [userId, email]);

// Transactions (ACID)
const connection = await pool.getConnection();
await connection.beginTransaction();
try {
  await connection.query('UPDATE orders SET status = ? WHERE id = ?', [status, orderId]);
  await connection.query('INSERT INTO audit_logs ...', [...]);
  await connection.commit();
} catch (error) {
  await connection.rollback();
}


// ============================================
// 12. API DESIGN PATTERNS
// ============================================

// RESTful API
GET    /api/orders          // List all
POST   /api/orders          // Create
GET    /api/orders/:id      // Get one
PUT    /api/orders/:id      // Update
DELETE /api/orders/:id      // Delete

// Status Codes
201 Created           // POST successful
200 OK                // GET/PUT/DELETE successful
400 Bad Request       // Validation error
401 Unauthorized      // No auth token
403 Forbidden         // Auth token valid but no access
404 Not Found         // Resource doesn't exist
500 Internal Error    // Server error


// ============================================
// 13. PERFORMANCE OPTIMIZATION
// ============================================

// Pagination
const offset = (page - 1) * limit;
const query = 'SELECT * FROM orders LIMIT ? OFFSET ?';
const [results] = await pool.query(query, [limit, offset]);

// Indexing
CREATE INDEX idx_user_id ON orders(user_id);
CREATE INDEX idx_status ON orders(status);

// Query Optimization
// Good: Specific columns
SELECT id, name, email FROM users;

// Bad: All columns
SELECT * FROM users;


// ============================================
// 14. VALIDATION & SANITIZATION
// ============================================

// Joi schema validation
const schema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  age: Joi.number().min(18).max(100).optional()
});

const { error, value } = schema.validate(userData);

if (error) {
  console.error('Validation failed:', error.details);
}


// ============================================
// 15. AUTHENTICATION & SECURITY
// ============================================

// JWT Token
const token = jwt.sign(
  { userId, role: 'customer' },  // Payload
  process.env.JWT_SECRET,         // Secret
  { expiresIn: '24h' }            // Options
);

// Verify Token
jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
  if (err) {
    // Token invalid or expired
  } else {
    // Token valid
    console.log(decoded.userId);
  }
});

// Password Hashing
const hash = crypto
  .pbkdf2Sync(password, salt, 1000, 64, 'sha512')
  .toString('hex');

// Verification
const newHash = crypto
  .pbkdf2Sync(inputPassword, salt, 1000, 64, 'sha512')
  .toString('hex');
const isValid = newHash === storedHash;


// ============================================
// 16. TESTING
// ============================================

// Jest Unit Test
describe('OrderService', () => {
  it('should create an order', async () => {
    const order = await OrderService.createOrder(userId, data);
    expect(order).toHaveProperty('id');
    expect(order.status).toBe('pending');
  });

  it('should throw error for invalid data', async () => {
    await expect(
      OrderService.createOrder(userId, {})
    ).rejects.toThrow();
  });
});

// Supertest Integration Test
describe('POST /api/orders', () => {
  it('should create order with auth token', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send(orderData);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
  });
});


// ============================================
// 17. LOGGING & MONITORING
// ============================================

// Morgan HTTP Logging
app.use(morgan('combined')); // Log all requests

// Error Logging
const logError = (error, request) => {
  console.error({
    timestamp: new Date().toISOString(),
    message: error.message,
    path: request.path,
    userId: request.user?.id,
    stack: error.stack
  });
};

// Monitoring (Production)
// - Monitor error rates
// - Track response times
// - Check database connections
// - Memory usage
// - CPU usage


// ============================================
// 18. DOCKER & CONTAINERIZATION
// ============================================

// Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY src ./src
EXPOSE 5000
CMD ["node", "src/index.js"]

// Docker Compose
// - Orchestrate multiple services
// - MySQL + API containers
// - Network communication
// - Volume persistence


// ============================================
// 19. ENVIRONMENT MANAGEMENT
// ============================================

require('dotenv').config();

const dbHost = process.env.DB_HOST || 'localhost';
const dbPort = process.env.DB_PORT || 3306;
const jwtSecret = process.env.JWT_SECRET;

// .env file
NODE_ENV=development
PORT=5000
DB_HOST=localhost
JWT_SECRET=secret_key_123


// ============================================
// 20. ASYNC PATTERNS IN NODE
// ============================================

// Callback Pattern (Old - Avoid)
function getUser(id, callback) {
  setTimeout(() => {
    callback(null, { id, name: 'John' });
  }, 1000);
}

// Promise Pattern
function getUser(id) {
  return new Promise((resolve, reject) => {
    setTimeout(() => resolve({ id, name: 'John' }), 1000);
  });
}

// Async/Await Pattern (Best)
async function getUser(id) {
  return new Promise(resolve => {
    setTimeout(() => resolve({ id, name: 'John' }), 1000);
  });
}

// Usage
const user = await getUser(123);


console.log('✅ All concepts documented!');
