# API Usage Guide & Examples

## 🚀 Quick Start

### 1. Register a New User

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "customer@example.com",
    "password": "SecurePass123!",
    "first_name": "John",
    "last_name": "Doe",
    "phone": "+1-234-567-8900"
  }'
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "customer@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "role": "customer",
    "created_at": "2024-01-15T10:30:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 2. Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "customer@example.com",
    "password": "SecurePass123!"
  }'
```

**Save the token for subsequent requests:**
```bash
export TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### 3. Create an Order

```bash
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "total_amount": 299.98,
    "shipping_address": "123 Main Street, Apt 4B",
    "shipping_city": "New York",
    "shipping_state": "NY",
    "shipping_zip": "10001",
    "shipping_country": "USA",
    "payment_method": "credit_card",
    "notes": "Please deliver between 9 AM and 5 PM",
    "items": [
      {
        "product_name": "Laptop Computer",
        "product_sku": "LAPTOP-001",
        "quantity": 1,
        "unit_price": 299.98
      }
    ]
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "Order created successfully",
  "data": {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "order_number": "ORD-1705318200000-abc123def",
    "status": "pending",
    "total_amount": 299.98,
    "shipping_address": "123 Main Street, Apt 4B",
    "shipping_city": "New York",
    "shipping_state": "NY",
    "shipping_zip": "10001",
    "shipping_country": "USA",
    "payment_method": "credit_card",
    "notes": "Please deliver between 9 AM and 5 PM",
    "items": [
      {
        "id": "770e8400-e29b-41d4-a716-446655440002",
        "order_id": "660e8400-e29b-41d4-a716-446655440001",
        "product_name": "Laptop Computer",
        "product_sku": "LAPTOP-001",
        "quantity": 1,
        "unit_price": 299.98,
        "total_price": 299.98
      }
    ],
    "created_at": "2024-01-15T10:35:00.000Z"
  }
}
```

### 4. Get All Orders (With Pagination)

```bash
curl -X GET "http://localhost:5000/api/orders?page=1&limit=10" \
  -H "Authorization: Bearer $TOKEN"
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "order_number": "ORD-1705318200000-abc123def",
      "status": "pending",
      "total_amount": 299.98,
      "items": [...]
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "pages": 3
  }
}
```

### 5. Get Single Order

```bash
curl -X GET http://localhost:5000/api/orders/660e8400-e29b-41d4-a716-446655440001 \
  -H "Authorization: Bearer $TOKEN"
```

### 6. Update Order Status

```bash
curl -X PATCH http://localhost:5000/api/orders/660e8400-e29b-41d4-a716-446655440001/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "status": "confirmed"
  }'
```

**Valid statuses:** `pending`, `confirmed`, `processing`, `shipped`, `delivered`, `cancelled`

### 7. Update Order Details

```bash
curl -X PUT http://localhost:5000/api/orders/660e8400-e29b-41d4-a716-446655440001 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "shipping_address": "456 Park Avenue",
    "shipping_city": "Los Angeles",
    "notes": "Updated delivery instructions"
  }'
```

### 8. Delete Order

```bash
curl -X DELETE http://localhost:5000/api/orders/660e8400-e29b-41d4-a716-446655440001 \
  -H "Authorization: Bearer $TOKEN"
```

### 9. Admin: Get All Orders

```bash
# First, create an admin user or login as admin
curl -X GET "http://localhost:5000/api/orders/admin/all?page=1&limit=50&status=pending" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

---

## 🔐 Authentication & Authorization

### Token Structure

The JWT token contains:
```json
{
  "id": "user-uuid",
  "email": "user@example.com",
  "role": "customer",
  "iat": 1705318200,
  "exp": 1705404600
}
```

### Role-Based Access Control

| Endpoint | Customer | Manager | Admin |
|----------|----------|---------|-------|
| GET /api/orders | Own orders only | All orders | All orders |
| POST /api/orders | ✅ | ✅ | ✅ |
| PUT /api/orders/:id | Own order | Own order | Any order |
| DELETE /api/orders/:id | Own order | Own order | Any order |
| GET /api/orders/admin/all | ❌ | ✅ | ✅ |
| PATCH /api/users/:id/role | ❌ | ❌ | ✅ |

---

## 🐛 Error Handling Examples

### 1. Missing Required Field

```bash
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "total_amount": 100
    # Missing required fields
  }'
```

**Response: 400 Bad Request**
```json
{
  "error": "Validation failed",
  "details": [
    {
      "field": "shipping_address",
      "message": "\"shipping_address\" is required"
    },
    {
      "field": "shipping_city",
      "message": "\"shipping_city\" is required"
    }
  ]
}
```

### 2. Invalid Email Format

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "not-an-email",
    "password": "SecurePass123!"
  }'
```

**Response: 400 Bad Request**
```json
{
  "error": "Validation failed",
  "details": [
    {
      "field": "email",
      "message": "\"email\" must be a valid email"
    }
  ]
}
```

### 3. Weak Password

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "weak"
  }'
```

**Response: 400 Bad Request**
```json
{
  "error": "Validation failed",
  "details": [
    {
      "field": "password",
      "message": "\"password\" must be at least 8 characters and contain uppercase, lowercase, number, and special character"
    }
  ]
}
```

### 4. Duplicate Email

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "existing@example.com",
    "password": "SecurePass123!"
  }'
```

**Response: 409 Conflict**
```json
{
  "error": "Email already registered",
  "code": "EMAIL_EXISTS"
}
```

### 5. Invalid Credentials

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "WrongPassword123!"
  }'
```

**Response: 401 Unauthorized**
```json
{
  "error": "Invalid email or password",
  "code": "INVALID_CREDENTIALS"
}
```

### 6. Missing Authorization Token

```bash
curl -X GET http://localhost:5000/api/orders
```

**Response: 401 Unauthorized**
```json
{
  "error": "Access token required",
  "code": "NO_TOKEN"
}
```

### 7. Expired or Invalid Token

```bash
curl -X GET http://localhost:5000/api/orders \
  -H "Authorization: Bearer invalid_token_123"
```

**Response: 403 Forbidden**
```json
{
  "error": "Invalid or expired token",
  "code": "INVALID_TOKEN"
}
```

### 8. Insufficient Permissions

```bash
# Customer trying to access admin endpoint
curl -X GET "http://localhost:5000/api/orders/admin/all" \
  -H "Authorization: Bearer $CUSTOMER_TOKEN"
```

**Response: 403 Forbidden**
```json
{
  "error": "Forbidden",
  "message": "This action requires one of these roles: admin, manager"
}
```

### 9. Resource Not Found

```bash
curl -X GET http://localhost:5000/api/orders/non-existent-order-id \
  -H "Authorization: Bearer $TOKEN"
```

**Response: 404 Not Found**
```json
{
  "error": "Order not found"
}
```

### 10. Access Denied

```bash
# Customer trying to access another user's order
curl -X GET http://localhost:5000/api/orders/other-users-order-id \
  -H "Authorization: Bearer $CUSTOMER_TOKEN"
```

**Response: 403 Forbidden**
```json
{
  "error": "You do not have access to this order"
}
```

---

## 📊 Advanced Examples

### Create Multiple Orders with Items

```bash
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "total_amount": 599.97,
    "shipping_address": "789 Oak Avenue",
    "shipping_city": "Boston",
    "shipping_state": "MA",
    "shipping_zip": "02101",
    "shipping_country": "USA",
    "payment_method": "paypal",
    "notes": "Gift order - please wrap",
    "items": [
      {
        "product_name": "Wireless Headphones",
        "product_sku": "HEADPHONES-001",
        "quantity": 2,
        "unit_price": 149.99
      },
      {
        "product_name": "USB-C Cable",
        "product_sku": "CABLE-001",
        "quantity": 3,
        "unit_price": 9.99
      }
    ]
  }'
```

### Track Order Through Lifecycle

```bash
# 1. Create order (status: pending)
ORDER_ID="..."

# 2. Confirm order
curl -X PATCH http://localhost:5000/api/orders/$ORDER_ID/status \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"status": "confirmed"}'

# 3. Start processing
curl -X PATCH http://localhost:5000/api/orders/$ORDER_ID/status \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"status": "processing"}'

# 4. Ship order
curl -X PATCH http://localhost:5000/api/orders/$ORDER_ID/status \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"status": "shipped"}'

# 5. Mark as delivered
curl -X PATCH http://localhost:5000/api/orders/$ORDER_ID/status \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"status": "delivered"}'
```

---

## 📱 Postman Collection

Import this into Postman for easy testing:

```json
{
  "info": {
    "name": "Order Management API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Auth",
      "item": [
        {
          "name": "Register",
          "request": {
            "method": "POST",
            "url": "{{base_url}}/api/auth/register"
          }
        },
        {
          "name": "Login",
          "request": {
            "method": "POST",
            "url": "{{base_url}}/api/auth/login"
          }
        }
      ]
    },
    {
      "name": "Orders",
      "item": [
        {
          "name": "Create Order",
          "request": {
            "method": "POST",
            "url": "{{base_url}}/api/orders"
          }
        },
        {
          "name": "Get All Orders",
          "request": {
            "method": "GET",
            "url": "{{base_url}}/api/orders?page=1&limit=10"
          }
        }
      ]
    }
  ]
}
```

---

## 🔑 Common Response Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK | Successful GET/PUT/DELETE |
| 201 | Created | Successful POST |
| 400 | Bad Request | Validation error |
| 401 | Unauthorized | Missing/invalid token |
| 403 | Forbidden | No permission |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Resource already exists |
| 422 | Unprocessable | Validation failed |
| 500 | Internal Error | Server error |

---

**For more details, see README.md or CONCEPTS.md**
