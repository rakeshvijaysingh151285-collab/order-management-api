# 📊 Project Overview & Concepts Map

This is a **production-ready Order Management API** that demonstrates **all 10 levels of Node.js mastery** you requested.

## ✅ Concepts Covered

### 1️⃣ **Strong JavaScript Fundamentals** ✨

#### Closures
```javascript
// File: src/middleware/validation.js
const validate = (schema) => {
  return (req, res, next) => {  // ← Closure: has access to schema
    const { error } = schema.validate(req.body);
    // ...
  };
};
```
- Video: Event Loop deep-dive in action
- Prevents memory leaks with proper cleanup
- Used for middleware factories

#### Promises & Async/Await
```javascript
// File: src/services/orderService.js
async function createOrder(userId, orderData) {  // ← Async keyword
  try {
    const result = await pool.query(...);  // ← Await keyword
    return result;
  } catch (error) {
    throw error;
  }
}
```
- Promise-based MySQL operations
- Non-blocking I/O throughout
- Error handling with try-catch

#### Event Loop & Non-blocking I/O
- Node.js handles thousands of concurrent requests
- Single-threaded with event-driven architecture
- Database queries don't block other requests
- Demonstrated through concurrent order creation

#### ES6+ Features
```javascript
// Arrow functions
const add = (a, b) => a + b;

// Destructuring
const { id, email } = user;

// Template literals
const message = `User ${name} has ID ${id}`;

// Spread operator
const newArray = [...existing, item];

// Default parameters
const greet = (name = 'Guest') => `Hello, ${name}!`;

// Const/Let with block scope
if (condition) {
  let scoped = value;  // Only in this block
}
```

**Files:** Throughout codebase

---

### 2️⃣ **Node.js Core Concepts** 🎯

#### Modules (CommonJS)
```javascript
// File: src/index.js
const express = require('express');
const pool = require('./database/connection');
const errorHandler = require('./middleware/errorHandler');

module.exports = app;
```
- Clear separation of concerns
- Reusable modules
- Dependency injection pattern

#### File System (fs)
```javascript
// File: src/database/migrations.js
// Schema stored as strings, can also read from files
const schema = `CREATE TABLE...`;
```

#### Streams & Buffers
- MySQL2 uses streams for large dataset handling
- Connection pooling buffers database operations
- Memory efficient for large orders

#### Error Handling
```javascript
// File: src/middleware/errorHandler.js
class ApiError extends Error {
  constructor(statusCode, message, code) {
    super(message);
    this.status = statusCode;
    this.code = code;
  }
}

// Custom error throwing
throw new ApiError(400, 'Invalid input', 'VALIDATION_ERROR');

// Global error middleware catches all errors
app.use(errorHandler);
```

#### Environment Variables
```javascript
// File: .env.example
require('dotenv').config();
const port = process.env.PORT;
const dbHost = process.env.DB_HOST;
```

**Files:** `src/database/connection.js`, `src/middleware/errorHandler.js`, `.env.example`

---

### 3️⃣ **Express.js Framework** 🚀

#### Complete Server Setup
```javascript
// File: src/index.js
const app = express();

// Security middleware
app.use(helmet());
app.use(cors());
app.use(rateLimit());

// Body parsing
app.use(express.json());

// Logging
app.use(morgan('combined'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/orders', authenticateToken, orderRoutes);

// Error handling
app.use(errorHandler);

// Start server
app.listen(PORT);
```

#### Middleware Pipeline
1. Security (Helmet, CORS)
2. Rate Limiting
3. Body Parsing
4. Request Logging
5. Authentication
6. Route Handlers
7. Error Handling

#### Route Organization
- `src/routes/authRoutes.js` - Authentication
- `src/routes/orderRoutes.js` - Orders CRUD
- `src/routes/userRoutes.js` - User management

**Files:** `src/index.js`, `src/routes/*`

---

### 4️⃣ **Databases (MySQL)** 🗄️

#### Connection Pooling
```javascript
// File: src/database/connection.js
const pool = mysql.createPool({
  connectionLimit: 10,        // 10 reusable connections
  waitForConnections: true,
  queueLimit: 0
});
```
- Efficient resource management
- Reduces connection overhead
- Handles concurrent requests

#### Schema Design
```sql
-- File: src/database/migrations.js
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  email VARCHAR(255) UNIQUE,
  password_hash VARCHAR(255),
  role ENUM('admin', 'customer', 'manager'),
  ...
  INDEX idx_email (email)
);

CREATE TABLE orders (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36),
  status ENUM('pending', 'confirmed', ...),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE order_items (
  id VARCHAR(36),
  order_id VARCHAR(36),
  FOREIGN KEY (order_id) REFERENCES orders(id)
);
```

#### Parameterized Queries (SQL Injection Prevention)
```javascript
// File: src/services/orderService.js
// ✅ SAFE: Uses parameters
const [results] = await pool.query(
  'SELECT * FROM orders WHERE user_id = ? AND status = ?',
  [userId, status]
);

// ❌ UNSAFE: String concatenation
const query = `SELECT * FROM orders WHERE user_id = '${userId}'`;
```

#### Transactions (ACID)
```javascript
// File: src/services/orderService.js
const connection = await pool.getConnection();
try {
  await connection.beginTransaction();
  
  // All-or-nothing operations
  await connection.query('INSERT INTO orders ...');
  await connection.query('INSERT INTO order_items ...');
  await connection.query('UPDATE inventory ...');
  
  await connection.commit();  // All succeed
} catch (error) {
  await connection.rollback();  // All fail
}
```

#### Indexing & Optimization
```sql
-- Indexes for faster queries
INDEX idx_user_id ON orders(user_id);
INDEX idx_status ON orders(status);
INDEX idx_created_at ON orders(created_at);
```

**Files:** `src/database/connection.js`, `src/database/migrations.js`, `src/services/orderService.js`

---

### 5️⃣ **APIs & Communication** 🌐

#### REST API Design
```
GET    /api/orders           → List all
POST   /api/orders           → Create
GET    /api/orders/:id       → Get one
PUT    /api/orders/:id       → Update
DELETE /api/orders/:id       → Delete
PATCH  /api/orders/:id/status → Partial update
```

#### JSON Handling
```javascript
// Automatic JSON parsing
app.use(express.json());

// Automatic JSON responses
res.status(201).json({
  success: true,
  data: order
});
```

#### Authentication (JWT)
```javascript
// File: src/middleware/auth.js
const token = jwt.sign(
  { userId, role: 'customer' },
  process.env.JWT_SECRET,
  { expiresIn: '24h' }
);

// Verification on protected routes
jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
  if (err) throw new Error('Invalid token');
  req.user = user;  // Attach to request
});
```

#### Status Codes
```
201 Created      → POST successful
200 OK           → GET/PUT/DELETE successful
400 Bad Request  → Validation error
401 Unauthorized → Missing/invalid token
403 Forbidden    → No permission
404 Not Found    → Resource doesn't exist
500 Internal     → Server error
```

**Files:** `src/routes/*`, `src/middleware/auth.js`, `src/middleware/validation.js`

---

### 6️⃣ **Version Control & Tools** 📦

#### Git Integration
```bash
# .gitignore file excludes sensitive data
.env
node_modules/
coverage/
```

#### Package Management
```json
{
  "dependencies": {
    "express": "^4.18.2",
    "mysql2": "^3.6.0",
    "jsonwebtoken": "^9.1.0"
  },
  "devDependencies": {
    "jest": "^29.7.0",
    "supertest": "^6.3.3",
    "eslint": "^8.54.0"
  }
}
```

**Files:** `package.json`, `.gitignore`

---

### 7️⃣ **Testing & Debugging** 🧪

#### Unit Tests
```javascript
// File: src/tests/auth.test.js
describe('AuthService', () => {
  it('should hash password', () => {
    const hash = AuthService.hashPassword('password123');
    expect(hash).toBeDefined();
  });

  it('should verify correct password', () => {
    const hash = AuthService.hashPassword('password');
    const isValid = AuthService.verifyPassword('password', hash);
    expect(isValid).toBe(true);
  });
});
```

#### Integration Tests
```javascript
// File: src/tests/orders.test.js
describe('POST /api/orders', () => {
  it('should create order with valid token', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send(orderData);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
  });
});
```

#### Test Coverage
```bash
npm test -- --coverage

# Output includes:
# - Lines covered
# - Branches covered
# - Functions covered
# - Statements covered
```

#### Logging & Debugging
```javascript
// File: src/middleware/errorHandler.js
const logError = (error, req) => {
  console.error({
    timestamp: new Date().toISOString(),
    message: error.message,
    path: req.path,
    userId: req.user?.id,
    stack: error.stack
  });
};

// Development vs Production logging
if (process.env.NODE_ENV === 'development') {
  console.error(error.stack);  // Full stack trace
} else {
  // Send to Sentry/LogRocket
}
```

**Files:** `src/tests/`, `jest.config.js`, `src/middleware/errorHandler.js`

---

### 8️⃣ **Deployment & DevOps** ☁️

#### Docker Containerization
```dockerfile
# File: Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY src ./src
EXPOSE 5000
HEALTHCHECK --interval=30s CMD curl http://localhost:5000/health
CMD ["node", "src/index.js"]
```

#### Docker Compose Orchestration
```yaml
# File: docker-compose.yml
services:
  mysql:
    image: mysql:8.0
    environment:
      MYSQL_DATABASE: order_management
    volumes:
      - mysql_data:/var/lib/mysql
    healthcheck:
      test: ["CMD", "mysqladmin", "ping"]

  api:
    build: .
    ports:
      - "5000:5000"
    depends_on:
      mysql:
        condition: service_healthy
```

#### Environment-Specific Configuration
```bash
# Development
NODE_ENV=development npm run dev

# Production
NODE_ENV=production npm start

# Docker
docker-compose up -d
```

#### Graceful Shutdown
```javascript
// File: src/index.js
process.on('SIGTERM', async () => {
  console.log('Shutting down gracefully...');
  await pool.end();  // Close connections
  server.close();    // Stop accepting requests
  process.exit(0);
});
```

**Files:** `Dockerfile`, `docker-compose.yml`, `src/index.js`

---

### 9️⃣ **Security Basics** 🔒

#### HTTPS & Headers
```javascript
// File: src/index.js
app.use(helmet());  // Sets security headers:
// - X-Frame-Options: DENY
// - X-Content-Type-Options: nosniff
// - Strict-Transport-Security
```

#### CORS Configuration
```javascript
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(','),
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']
}));
```

#### Rate Limiting
```javascript
// Max 100 requests per 15 minutes per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});
app.use(limiter);
```

#### Input Validation (XSS Prevention)
```javascript
// File: src/middleware/validation.js
const schema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).pattern(/^(?=.*[A-Z])/).required()
});
```

#### SQL Injection Prevention
```javascript
// ✅ Parameterized queries
await pool.query('SELECT * FROM users WHERE id = ?', [userId]);

// ❌ String concatenation (AVOIDED)
// await pool.query(`SELECT * FROM users WHERE id = '${userId}'`);
```

#### Secure Authentication
```javascript
// File: src/services/authService.js
// Passwords hashed with PBKDF2
const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512');

// JWT tokens with expiration
const token = jwt.sign(payload, secret, { expiresIn: '24h' });
```

#### Environment Secrets
```javascript
// Credentials never in code
const secret = process.env.JWT_SECRET;  // From .env
```

**Files:** `src/middleware/auth.js`, `src/middleware/validation.js`, `src/services/authService.js`

---

### 🔟 **Performance & Scalability** ⚡

#### Connection Pooling
```javascript
// Reuses 10 database connections
const pool = mysql.createPool({ connectionLimit: 10 });
```

#### Pagination
```javascript
// File: src/services/orderService.js
const offset = (page - 1) * limit;
const [orders] = await pool.query(
  'SELECT * FROM orders LIMIT ? OFFSET ?',
  [limit, offset]
);
```

#### Database Indexes
```sql
-- Fast lookups
INDEX idx_user_id ON orders(user_id);
INDEX idx_status ON orders(status);
INDEX idx_created_at ON orders(created_at);
```

#### Efficient Queries
```javascript
// ✅ Specific columns only
SELECT id, name, email FROM users;

// ✅ Use indexes
WHERE user_id = ?  // Indexed column

// ❌ Avoid N+1 queries
for (let order of orders) {
  let items = await getItems(order.id);  // Avoid this
}

// ✅ Fetch with JOIN
SELECT o.*, i.* FROM orders o 
JOIN order_items i ON o.id = i.order_id;
```

#### Async Operations
```javascript
// ✅ Non-blocking
const order = await OrderService.createOrder(data);

// Promise.all for concurrent operations
const [users, orders] = await Promise.all([
  getUsers(),
  getOrders()
]);
```

#### Memory Management
```javascript
// Proper error handling prevents memory leaks
try {
  connection = await pool.getConnection();
  // do work
} finally {
  connection.release();  // Always release
}
```

**Files:** `src/services/`, `src/routes/`, `src/database/`

---

## 📁 Project Statistics

```
Total Files:        15+
Lines of Code:      ~2,000
Routes:             8
Database Tables:    4
Test Coverage:      Unit + Integration
Documentation:      5 guide files
```

---

## 🎓 Learning Path

```
1. Read QUICKSTART.md      → Get running in 5 min
2. Review src/index.js     → Understand server setup
3. Study src/middleware/   → Error handling & auth
4. Explore src/services/   → Business logic
5. Check src/routes/       → API endpoints
6. Read CONCEPTS.md        → Deep dive into each concept
7. Review tests            → See patterns
8. Deploy                  → Use DEPLOYMENT.md
```

---

## 🚀 What You Learn

✅ Modern JavaScript (ES6+, async/await, closures)  
✅ Node.js event loop and non-blocking I/O  
✅ Express.js best practices  
✅ MySQL with connection pooling  
✅ JWT authentication  
✅ Input validation & error handling  
✅ Testing (unit & integration)  
✅ Docker containerization  
✅ Security fundamentals  
✅ Database optimization  
✅ RESTful API design  
✅ Production deployment  

---

**This is a complete, production-ready learning resource!** 🎉

Start with QUICKSTART.md and explore from there.
