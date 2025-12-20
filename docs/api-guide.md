# API Documentation Guide

This guide explains how to use the NileLink Platform APIs. For interactive API exploration, visit the Swagger UI at `http://localhost:4000/api-docs`.

## Table of Contents

1. [Authentication](#authentication)
2. [Base URLs](#base-urls)
3. [API Endpoints](#api-endpoints)
4. [Common Response Formats](#common-response-formats)
5. [Error Handling](#error-handling)
6. [Rate Limiting](#rate-limiting)
7. [Examples](#examples)

---

## Authentication

All protected endpoints require a JWT bearer token in the `Authorization` header.

### Obtain Token

**Endpoint:** `POST /api/v1/auth/login`

```bash
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

**Response:**

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": 3600,
  "user": {
    "id": "usr_550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

### Use Token

```bash
curl -X GET http://localhost:4000/api/v1/orders \
  -H "Authorization: Bearer <accessToken>"
```

---

## Base URLs

| Environment | URL |
|---|---|
| Local Development | `http://localhost:4000` |
| Production | `https://api.nilelink.io` |

All endpoints are prefixed with `/api/v1`.

---

## API Endpoints

### Authentication

#### Register User

```http
POST /auth/register
Content-Type: application/json

{
  "email": "newuser@example.com",
  "password": "securePassword123",
  "name": "Jane Smith"
}
```

**Response:** `201 Created`

```json
{
  "id": "usr_550e8400-e29b-41d4-a716-446655440000",
  "email": "newuser@example.com",
  "name": "Jane Smith",
  "createdAt": "2024-01-15T10:30:00Z"
}
```

#### Login

See [Obtain Token](#obtain-token) section above.

### Orders

#### Create Order

```http
POST /orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "items": [
    {
      "productId": "prd_550e8400-e29b-41d4-a716-446655440000",
      "quantity": 2,
      "price": 29.99
    }
  ]
}
```

**Response:** `201 Created`

```json
{
  "id": "ord_550e8400-e29b-41d4-a716-446655440000",
  "userId": "usr_550e8400-e29b-41d4-a716-446655440000",
  "items": [...],
  "status": "pending",
  "totalAmount": 59.98,
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T10:30:00Z"
}
```

#### Get Orders

```http
GET /orders?status=pending&limit=20
Authorization: Bearer <token>
```

**Response:** `200 OK`

```json
[
  {
    "id": "ord_550e8400-e29b-41d4-a716-446655440000",
    "userId": "usr_550e8400-e29b-41d4-a716-446655440000",
    "items": [...],
    "status": "pending",
    "totalAmount": 59.98,
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
]
```

#### Get Order Details

```http
GET /orders/{orderId}
Authorization: Bearer <token>
```

**Response:** `200 OK` - Returns full order object

### Inventory

#### List Products

```http
GET /inventory/products?category=electronics&minPrice=10&maxPrice=100
```

**Response:** `200 OK`

```json
[
  {
    "id": "prd_550e8400-e29b-41d4-a716-446655440000",
    "name": "Wireless Headphones",
    "description": "High-quality Bluetooth headphones",
    "price": 79.99,
    "stock": 150,
    "category": "electronics"
  }
]
```

#### Get Product Details

```http
GET /inventory/products/{productId}
```

**Response:** `200 OK` - Returns single product object

### Payments

#### Process Payment

```http
POST /payments
Authorization: Bearer <token>
Content-Type: application/json

{
  "orderId": "ord_550e8400-e29b-41d4-a716-446655440000",
  "amount": 59.98,
  "method": "card"
}
```

**Response:** `200 OK`

```json
{
  "transactionId": "txn_550e8400-e29b-41d4-a716-446655440000",
  "status": "success",
  "amount": 59.98,
  "timestamp": "2024-01-15T10:32:00Z"
}
```

### Deliveries

#### Get Delivery Status

```http
GET /deliveries
Authorization: Bearer <token>
```

**Response:** `200 OK`

```json
[
  {
    "id": "del_550e8400-e29b-41d4-a716-446655440000",
    "orderId": "ord_550e8400-e29b-41d4-a716-446655440000",
    "status": "in_transit",
    "estimatedDelivery": "2024-01-16",
    "address": "123 Main St, Cairo, Egypt"
  }
]
```

---

## Common Response Formats

### Success Response

All successful responses follow this format:

```json
{
  "data": {
    // Response payload
  },
  "meta": {
    "timestamp": "2024-01-15T10:30:00Z",
    "requestId": "req_550e8400-e29b-41d4-a716-446655440000"
  }
}
```

### Error Response

```json
{
  "error": {
    "code": "INVALID_REQUEST",
    "message": "Missing required field: items",
    "details": {
      "field": "items",
      "reason": "required"
    }
  },
  "meta": {
    "timestamp": "2024-01-15T10:30:00Z",
    "requestId": "req_550e8400-e29b-41d4-a716-446655440000"
  }
}
```

---

## Error Handling

### HTTP Status Codes

| Status | Meaning | Example |
|---|---|---|
| 200 | OK | Successful GET/POST |
| 201 | Created | Resource created |
| 400 | Bad Request | Invalid input data |
| 401 | Unauthorized | Missing/invalid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Server Error | Internal server error |

### Common Error Codes

| Code | Description |
|---|---|
| `INVALID_REQUEST` | Request data validation failed |
| `UNAUTHORIZED` | Missing or invalid authentication token |
| `FORBIDDEN` | User lacks required permissions |
| `NOT_FOUND` | Requested resource not found |
| `CONFLICT` | Resource conflict (e.g., duplicate order) |
| `RATE_LIMIT_EXCEEDED` | Too many requests in time window |
| `SERVICE_UNAVAILABLE` | Dependent service is unavailable |

### Handling Errors

```javascript
fetch('http://localhost:4000/api/v1/orders', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify(orderData)
})
.then(res => {
  if (!res.ok) {
    // Handle HTTP error
    return res.json().then(err => {
      throw new Error(`${err.error.code}: ${err.error.message}`);
    });
  }
  return res.json();
})
.catch(err => {
  console.error('API Error:', err.message);
});
```

---

## Rate Limiting

API requests are rate-limited to prevent abuse:

- **Default**: 100 requests per minute per user
- **Premium**: 1000 requests per minute per user

Rate limit headers in response:

```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1705329000
```

When limit exceeded, server returns `429 Too Many Requests`:

```json
{
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Rate limit exceeded. Retry after 60 seconds.",
    "retryAfter": 60
  }
}
```

---

## Examples

### Complete Order Workflow

```javascript
// 1. Login
const loginRes = await fetch('http://localhost:4000/api/v1/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'password123'
  })
});
const { accessToken } = await loginRes.json();

// 2. Get Products
const productsRes = await fetch('http://localhost:4000/api/v1/inventory/products', {
  headers: { 'Authorization': `Bearer ${accessToken}` }
});
const products = await productsRes.json();

// 3. Create Order
const orderRes = await fetch('http://localhost:4000/api/v1/orders', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${accessToken}`
  },
  body: JSON.stringify({
    items: [
      {
        productId: products[0].id,
        quantity: 2,
        price: products[0].price
      }
    ]
  })
});
const { id: orderId } = await orderRes.json();

// 4. Process Payment
const paymentRes = await fetch('http://localhost:4000/api/v1/payments', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${accessToken}`
  },
  body: JSON.stringify({
    orderId,
    amount: 59.98,
    method: 'card'
  })
});
const payment = await paymentRes.json();

// 5. Track Delivery
const deliveriesRes = await fetch('http://localhost:4000/api/v1/deliveries', {
  headers: { 'Authorization': `Bearer ${accessToken}` }
});
const deliveries = await deliveriesRes.json();

console.log('Order placed:', orderId);
console.log('Payment:', payment);
console.log('Delivery:', deliveries);
```

### Using cURL

```bash
# Login
TOKEN=$(curl -s -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}' \
  | jq -r '.accessToken')

# Get Orders
curl -X GET http://localhost:4000/api/v1/orders \
  -H "Authorization: Bearer $TOKEN" \
  | jq .

# Create Order
curl -X POST http://localhost:4000/api/v1/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "items": [
      {"productId":"prd_123","quantity":2,"price":29.99}
    ]
  }' | jq .
```

---

## Support

For API issues or questions:

- **Documentation**: [swagger UI](http://localhost:4000/api-docs)
- **Event Schemas**: See [event-schemas.md](./event-schemas.md)
- **Monitoring**: View metrics at [Grafana](http://localhost:3000)
- **Logs**: Check service logs via `docker logs <service-name>`
