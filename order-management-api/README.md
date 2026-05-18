# Order Management API

Production-ready Order Management API built with **Node.js, Express, MySQL**, demonstrating all modern JavaScript and backend fundamentals.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Documentation](#api-documentation)
- [Concepts Covered](#concepts-covered)
- [Testing](#testing)
- [Deployment](#deployment)

## ✨ Features

### Core Functionality
- ✅ User Authentication (JWT + Password Hashing)
- ✅ Order CRUD Operations
- ✅ Order Items Management
- ✅ User Role-Based Access Control (Admin, Manager, Customer)
- ✅ Order Status Tracking
- ✅ Pagination & Filtering
- ✅ Audit Logging

### Security
- 🔒 Helmet for HTTP headers protection
- 🔒 CORS configuration
- 🔒 Rate limiting (100 requests per 15 minutes)
- 🔒 Input validation & sanitization (Joi schemas)
- 🔒 SQL injection prevention (parameterized queries)
- 🔒 XSS protection
- 🔒 JWT token authentication

### Code Quality
- 📝 Comprehensive error handling
- 📝 Request logging with Morgan
- 📝 Database connection pooling
- 📝 Graceful shutdown handling
- 📝 Unhandled rejection monitoring

## 🛠 Tech Stack

| Component | Technology |
|-----------|-----------|
| **Runtime** | Node.js 16+ |
| **Framework** | Express.js |
| **Database** | MySQL 8.0 |
| **Authentication** | JWT (jsonwebtoken) |
| **Validation** | Joi |
| **Security** | Helmet, CORS, Rate Limiting |
| **Testing** | Jest, Supertest |
| **Containerization** | Docker, Docker Compose |
| **Code Quality** | ESLint |

## 📁 Project Structure

```
order-management-api/
├── src/
│   ├── index.js                 # Main entry point
│   ├── database/
│   │   ├── connection.js        # DB connection pool
│   │   └── migrations.js        # Schema setup
│   ├── middleware/
│   │   ├── auth.js              # JWT authentication
│   │   ├── errorHandler.js      # Global error handling
│   │   └── validation.js        # Input validation schemas
│   ├── routes/
│   │   ├── authRoutes.js        # Auth endpoints
│   │   ├── orderRoutes.js       # Order endpoints
│   │   └── userRoutes.js        # User endpoints
│   ├── services/
│   │   ├── authService.js       # Auth business logic
│   │   └── orderService.js      # Order business logic
│   └── tests/
│       ├── auth.test.js         # Auth tests
│       └── orders.test.js       # Order tests
├── package.json
├── docker-compose.yml
├── Dockerfile
├── jest.config.js
├── .env.example
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js 16+
- MySQL 8.0+ (or use Docker)
- npm or yarn

### Local Setup (Without Docker)

1. **Clone and install**
   ```bash
   cd order-management-api
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials
   ```

3. **Create database and migrate schema**
   ```bash
   # Create database manually (or use MySQL GUI)
   mysql -u root -p -e "CREATE DATABASE order_management;"
   
   # Run migrations
   npm run db:migrate
   ```

4. **Start development server**
   ```bash
   npm run dev  # With nodemon for auto-reload
   # or
   npm start    # Production start
   ```

5. **Server runs on** `http://localhost:5000`

### Docker Setup (Recommended)

```bash
# Build and start all services
docker-compose up -d

# Wait for healthy status
docker-compose ps

# Run migrations inside container
docker exec order-management-api npm run db:migrate

# View logs
docker-compose logs -f api

# Stop services
docker-compose down
```

## 📚 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "first_name": "John",
  "last_name": "Doe",
  "phone": "+1-234-567-8900"
}

Response: 201 Created
{
  "success": true,
  "user": { ... },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!"
}

Response: 200 OK
{
  "success": true,
  "user": { ... },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

### Order Endpoints

#### Create Order
```http
POST /api/orders
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "total_amount": 299.98,
  "shipping_address": "123 Main Street",
  "shipping_city": "New York",
  "shipping_state": "NY",
  "shipping_zip": "10001",
  "shipping_country": "USA",
  "payment_method": "credit_card",
  "notes": "Please deliver after 5 PM",
  "items": [
    {
      "product_name": "Laptop",
      "product_sku": "LAPTOP-001",
      "quantity": 1,
      "unit_price": 299.98
    }
  ]
}

Response: 201 Created
{
  "success": true,
  "message": "Order created successfully",
  "data": { ... }
}
```

#### Get User Orders
```http
GET /api/orders?page=1&limit=10
Authorization: Bearer <TOKEN>

Response: 200 OK
{
  "success": true,
  "data": [ ... ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "pages": 5
  }
}
```

#### Get Single Order
```http
GET /api/orders/:orderId
Authorization: Bearer <TOKEN>

Response: 200 OK
{
  "success": true,
  "data": { ... }
}
```

#### Update Order Status
```http
PATCH /api/orders/:orderId/status
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "status": "confirmed"
}

Response: 200 OK
{
  "success": true,
  "message": "Order status updated to confirmed"
}
```

#### Delete Order
```http
DELETE /api/orders/:orderId
Authorization: Bearer <TOKEN>

Response: 200 OK
{
  "success": true,
  "message": "Order deleted successfully"
}
```

## 📖 Concepts Covered

### 1. **Strong JavaScript Fundamentals**
- ✅ **Closures**: Auth middleware and error handlers use closures
- ✅ **Promises & Async/Await**: All database operations use promises
- ✅ **Event Loop**: Non-blocking I/O throughout the app
- ✅ **ES6+ Features**: Arrow functions, destructuring, template literals, spread operator

### 2. **Node.js Core Concepts**
- ✅ **Modules**: Clear separation of concerns using `require/import`
- ✅ **Event Emitters**: Database connection pooling
- ✅ **Streams**: MySQL2 uses streams for large datasets
- ✅ **Error Handling**: Try-catch, error callbacks, global handlers

### 3. **Express.js Framework**
- ✅ Middleware pipeline
- ✅ Route organization
- ✅ Error handling middleware
- ✅ Request/response cycle

### 4. **Database (MySQL)**
- ✅ Connection pooling
- ✅ Parameterized queries (prevent SQL injection)
- ✅ Transactions (ACID properties)
- ✅ Indexes and optimization
- ✅ Foreign keys and relationships

### 5. **Authentication & Security**
- ✅ JWT tokens
- ✅ Password hashing
- ✅ Role-based access control (RBAC)
- ✅ Rate limiting
- ✅ Input validation

### 6. **Testing & Debugging**
- ✅ Unit tests with Jest
- ✅ Integration tests with Supertest
- ✅ Coverage reports
- ✅ Error logging

### 7. **Performance & Scalability**
- ✅ Connection pooling
- ✅ Pagination
- ✅ Indexing
- ✅ Caching headers

### 8. **Deployment & DevOps**
- ✅ Docker containerization
- ✅ Docker Compose orchestration
- ✅ Environment variables
- ✅ Health checks
- ✅ Graceful shutdown

## 🧪 Testing

### Run Tests
```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm test -- --coverage
```

### Test Structure
- `src/tests/auth.test.js` - Authentication service tests
- `src/tests/orders.test.js` - Order endpoints tests

## 📦 Deployment

### Environment-Specific Configuration
```bash
NODE_ENV=production npm start
```

### Production Checklist
- [ ] Set strong `JWT_SECRET`
- [ ] Use environment-specific database
- [ ] Enable HTTPS
- [ ] Configure proper CORS origins
- [ ] Set up monitoring and logging
- [ ] Use a process manager (PM2)
- [ ] Set up CI/CD pipeline
- [ ] Regular backups

### Cloud Deployment Options
- **AWS EC2** + RDS for MySQL
- **Heroku** (simple deployment)
- **DigitalOcean** (affordable VPS)
- **Google Cloud Run** (serverless)
- **Azure App Service** + Azure Database for MySQL

## 🔒 Security Best Practices Implemented

| Practice | Implementation |
|----------|-----------------|
| HTTPS | Use reverse proxy (Nginx) in production |
| CORS | Configured with allowed origins |
| Rate Limiting | 100 requests per 15 minutes |
| SQL Injection | Parameterized queries |
| XSS | Input validation with Joi |
| CSRF | Stateless JWT (API-first) |
| Secrets | Environment variables |
| Logging | Error tracking without sensitive data |
| Passwords | Hashed with crypto (use bcrypt in production) |
| Headers | Helmet security headers |

## 🛠️ Development Commands

```bash
# Start development server with auto-reload
npm run dev

# Start production server
npm start

# Run tests
npm test

# Lint code
npm run lint

# Run database migrations
npm run db:migrate

# Docker commands
npm run docker:build
npm run docker:up
npm run docker:down
```

## 📝 Key Features Explained

### Connection Pooling
```javascript
// Maintains 10 connections ready for requests
const pool = mysql.createPool({
  connectionLimit: 10,
  waitForConnections: true
});
```

### Transactions (ACID)
```javascript
// Ensures all operations succeed or all fail
await connection.beginTransaction();
await connection.query(...);
await connection.commit(); // or rollback()
```

### JWT Authentication
```javascript
// Token includes user info + expiration
const token = jwt.sign(payload, SECRET, { expiresIn: '24h' });

// Verify on each protected route
jwt.verify(token, SECRET, (err, user) => { ... });
```

### Role-Based Access Control
```javascript
// Restrict endpoints to specific roles
router.get('/admin', authorize('admin', 'manager'), handler);
```

## 📞 Support & Documentation

- **Issues**: Create an issue in the repository
- **Questions**: Check API documentation in `/docs`
- **Contributing**: Follow the contribution guidelines

## 📄 License

MIT License - Free to use for personal and commercial projects

---

**Happy coding!** 🚀

Built with ❤️ for learning and production-ready applications.
