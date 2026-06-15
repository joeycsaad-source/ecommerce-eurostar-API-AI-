# E-Commerce REST API (Eurostar)

## Description

A lightweight **Express** REST API for a small e-commerce flow. It uses **in-memory storage** (no database), **JWT** authentication, and supports user registration, login, product checkout, and a health check endpoint.

Project layout:

```
src/
  controllers/   HTTP handlers
  middleware/    JWT authentication
  models/        In-memory store and seed data
  routes/        Route definitions
  services/      Business logic
  app.js         Express application
  config.js      Port and JWT settings
  index.js       Server entry point
```

## Installation

1. Clone the repository and switch to the `feat/rest-api` branch (or use this folder).
2. Install dependencies:

```bash
npm install
```

Requires **Node.js** (v18+ recommended).

## How to Run

Start the server:

```bash
npm start
```

The API listens on **http://localhost:3000** by default. Override with the `PORT` environment variable. Optional: set `JWT_SECRET` for production.

## Rules

- **Endpoints**: Only four routes are exposed:
  - `POST /login`
  - `POST /register`
  - `POST /checkout` (JWT required)
  - `GET /healthcheck`
- **Storage**: All users, products, and orders live in memory; data is reset when the process restarts.
- **Authentication**: Checkout requires a valid JWT in the `Authorization: Bearer <token>` header (obtained from login or register).
- **Checkout payment**:
  - Allowed methods: `cash` or `credit_card` only.
  - **Cash** payments receive a **10% discount** on the line subtotal.
  - **Credit card** pays full subtotal (no discount).
- **Passwords**: Stored hashed with **bcryptjs**.

## Existent Data

### Seed users (password for all: `password123`)

| Username | Email              |
|----------|--------------------|
| alice    | alice@example.com  |
| bob      | bob@example.com    |
| carol    | carol@example.com  |

### Seed products

| ID | Name                 | Price (USD) |
|----|----------------------|-------------|
| 1  | Wireless Headphones  | 79.99       |
| 2  | Smart Watch          | 149.99      |
| 3  | USB-C Hub            | 39.99       |

New users registered via the API are also kept in memory until the server stops.

## How to Use the Rest API

Base URL: `http://localhost:3000`

### GET /healthcheck

No authentication.

**Example**

```bash
curl http://localhost:3000/healthcheck
```

**Response (200)**

```json
{
  "status": "ok",
  "timestamp": "2026-06-15T12:00:00.000Z"
}
```

### POST /login

Authenticate with **username** or **email** and password. Returns a JWT.

**Body (JSON)**

```json
{
  "username": "alice",
  "password": "password123"
}
```

Or:

```json
{
  "email": "alice@example.com",
  "password": "password123"
}
```

**Example**

```bash
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"alice\",\"password\":\"password123\"}"
```

**Response (200)**

```json
{
  "token": "<jwt>",
  "user": {
    "id": 1,
    "username": "alice",
    "email": "alice@example.com"
  }
}
```

### POST /register

Create a new user. Returns a JWT.

**Body (JSON)**

```json
{
  "username": "dave",
  "email": "dave@example.com",
  "password": "yourSecurePassword"
}
```

**Example**

```bash
curl -X POST http://localhost:3000/register \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"dave\",\"email\":\"dave@example.com\",\"password\":\"secret456\"}"
```

**Response (201)** — same shape as login (`token` + `user`).

### POST /checkout

**Requires JWT.** Purchase a product by ID.

**Headers**

```
Authorization: Bearer <token>
Content-Type: application/json
```

**Body (JSON)**

| Field           | Required | Description                          |
|-----------------|----------|--------------------------------------|
| productId       | yes      | Seed product ID (1–3)                |
| paymentMethod   | yes      | `cash` or `credit_card`              |
| quantity        | no       | Positive integer (default: 1)        |

**Example (cash — 10% discount)**

```bash
curl -X POST http://localhost:3000/checkout \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_HERE" \
  -d "{\"productId\":1,\"quantity\":1,\"paymentMethod\":\"cash\"}"
```

**Example response (201)**

```json
{
  "order": {
    "id": 1,
    "userId": 1,
    "productId": 1,
    "productName": "Wireless Headphones",
    "quantity": 1,
    "unitPrice": 79.99,
    "paymentMethod": "cash",
    "subtotal": 79.99,
    "discount": 8,
    "total": 71.99,
    "createdAt": "2026-06-15T12:00:00.000Z"
  }
}
```

**Example (credit_card — no discount)**

```bash
curl -X POST http://localhost:3000/checkout \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_HERE" \
  -d "{\"productId\":2,\"paymentMethod\":\"credit_card\"}"
```

### Common errors

| Status | Meaning                                      |
|--------|----------------------------------------------|
| 400    | Missing or invalid request fields            |
| 401    | Missing/invalid JWT or wrong login password  |
| 404    | Unknown product                              |
| 409    | Username or email already exists on register |

---

MIT-style use for learning and demos. Not production-hardened.
