# 🚀 Quick Start Guide

Get the Order Management API running in **5 minutes**!

## Option 1: Docker (Fastest ⚡)

### Prerequisites
- Docker & Docker Compose installed

### Steps

```bash
# 1. Start all services
docker-compose up -d

# 2. Wait ~30 seconds for MySQL to be ready, then run migrations
docker exec order-management-api npm run db:migrate

# 3. Test the API
curl http://localhost:5000/health

# Expected output:
# {
#   "message": "API is running",
#   "timestamp": "2024-01-15T10:30:00.000Z",
#   "uptime": 5
# }

# ✅ API is running on http://localhost:5000
```

**Stop services:**
```bash
docker-compose down
```

---

## Option 2: Local npm (For Development)

### Prerequisites
- Node.js 16+
- MySQL 8.0 running locally

### Steps

```bash
# 1. Install dependencies
npm install

# 2. Create .env file
cp .env.example .env

# 3. Edit .env with your database credentials
# nano .env

# 4. Create database
mysql -u root -p -e "CREATE DATABASE order_management;"

# 5. Run migrations
npm run db:migrate

# 6. Start development server with hot-reload
npm run dev

# ✅ API is running on http://localhost:5000
```

---

## 📝 First API Calls

### 1. Register a User

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "Password123!",
    "first_name": "John",
    "last_name": "Doe"
  }'
```

**Response:**
```json
{
  "success": true,
  "user": { "id": "...", "email": "user@example.com", "role": "customer" },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Save the token:**
```bash
export TOKEN="eyJhbGciOiJIUzI1NiIs..."
```

### 2. Create an Order

```bash
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "total_amount": 99.99,
    "shipping_address": "123 Main St",
    "shipping_city": "New York",
    "shipping_zip": "10001",
    "shipping_country": "USA",
    "payment_method": "credit_card",
    "items": [
      {
        "product_name": "Laptop",
        "quantity": 1,
        "unit_price": 99.99
      }
    ]
  }'
```

### 3. Get All Orders

```bash
curl -X GET "http://localhost:5000/api/orders?page=1&limit=10" \
  -H "Authorization: Bearer $TOKEN"
```

### 4. Update Order Status

```bash
curl -X PATCH http://localhost:5000/api/orders/ORDER_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"status": "confirmed"}'
```

---

## 📚 Project Structure

```
order-management-api/
├── src/
│   ├── index.js              ← Main server
│   ├── database/             ← DB connection & migrations
│   ├── middleware/           ← Auth, validation, errors
│   ├── routes/               ← API endpoints
│   ├── services/             ← Business logic
│   └── tests/                ← Unit & integration tests
├── package.json              ← Dependencies
├── docker-compose.yml        ← Docker setup
├── .env.example              ← Environment template
└── README.md                 ← Full documentation
```

---

## 🎯 Key Files to Understand

| File | Purpose |
|------|---------|
| `src/index.js` | Express app setup, middleware configuration |
| `src/database/connection.js` | MySQL connection pool |
| `src/middleware/auth.js` | JWT authentication & authorization |
| `src/routes/orderRoutes.js` | Order API endpoints |
| `src/services/orderService.js` | Order business logic |
| `package.json` | Dependencies & scripts |

---

## 🧪 Testing

### Run Tests
```bash
npm test

# Watch mode (auto-rerun on changes)
npm run test:watch

# Coverage report
npm test -- --coverage
```

---

## 📊 API Endpoints Summary

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/auth/register` | Create new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/orders` | Get user's orders |
| POST | `/api/orders` | Create order |
| GET | `/api/orders/:id` | Get order details |
| PATCH | `/api/orders/:id/status` | Update status |
| DELETE | `/api/orders/:id` | Delete order |

**Full API docs:** See [API_EXAMPLES.md](API_EXAMPLES.md)

---

## 🌐 Environment Variables

Create `.env` file:
```
NODE_ENV=development
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=order_management
JWT_SECRET=your_secret_key_min_32_characters
JWT_EXPIRY=24h
```

---

## 🐛 Troubleshooting

### MySQL Connection Error
```bash
# Make sure MySQL is running
mysql -u root -p -e "SELECT 1"

# Check credentials in .env
```

### Port 5000 Already in Use
```bash
# Find and kill the process
lsof -i :5000
kill -9 <PID>
```

### Migrations Not Running
```bash
# Run manually
npm run db:migrate

# Check database
mysql -u root -p order_management
SHOW TABLES;
```

---

## 📚 Learning Resources

- **JavaScript Concepts:** See [CONCEPTS.md](CONCEPTS.md)
- **Full API Reference:** See [API_EXAMPLES.md](API_EXAMPLES.md)
- **Deployment Guide:** See [DEPLOYMENT.md](DEPLOYMENT.md)
- **Complete Documentation:** See [README.md](README.md)

---

## 🚀 Next Steps

1. ✅ **Understand the code** - Read [CONCEPTS.md](CONCEPTS.md)
2. ✅ **Test the API** - Use examples from [API_EXAMPLES.md](API_EXAMPLES.md)
3. ✅ **Run tests** - `npm test`
4. ✅ **Deploy** - Follow [DEPLOYMENT.md](DEPLOYMENT.md)
5. ✅ **Scale** - Add features and optimize

---

## 💡 Common Tasks

### Add a New Route
1. Create handler in appropriate `src/routes/*.js`
2. Add validation schema to `src/middleware/validation.js`
3. Implement business logic in `src/services/`
4. Write tests in `src/tests/`

### Add Database Table
1. Add schema to `src/database/migrations.js`
2. Run `npm run db:migrate`
3. Create service methods for CRUD
4. Create API routes

### Deploy to Production
1. Push code to GitHub
2. Follow [DEPLOYMENT.md](DEPLOYMENT.md)
3. Run migrations on production database
4. Monitor logs and health

---

## 📞 Support

- Check existing tests for usage examples
- Review [API_EXAMPLES.md](API_EXAMPLES.md) for common patterns
- See [DEPLOYMENT.md](DEPLOYMENT.md) for production setup
- Read [CONCEPTS.md](CONCEPTS.md) to understand the code

---

**Happy coding! 🎉**

Need help? Open an issue on GitHub or check the documentation files.
