# Harbor & Pine — NestJS Ecommerce API

A RESTful ecommerce backend built with **NestJS** using in-memory storage.
Lab Task 9 adds the NestJS HTTP request lifecycle to the Lab Task 8 API.

## Setup

```bash
npm install
npm run start:dev   # hot-reload dev server
npm run start       # build and start once
```

Server runs at `http://localhost:3000/api`

## Request lifecycle

1. **Middleware** assigns an `X-Request-Id`, logs the method and path, and logs the final status and duration when the response finishes.
2. **Guard** requires `Content-Type: application/json` for POST and PATCH requests. Other media types get HTTP 415.
3. **Inbound interceptor** logs the selected controller and method before invoking the route.
4. **Pipes** validate JSON fields and parse numeric route IDs. Create requests require the fields in the examples below. PATCH requests for users and products validate whichever recognized fields are supplied. Validation failures return HTTP 400.
5. **Controller and service** handle the request and read or write the in-memory store.
6. **Outbound interceptor** logs whether the handler returned or threw.
7. **Exception filter** logs uncaught errors and delegates to Nest's standard error response. For example, a missing product returns HTTP 404. A guard rejection reaches the filter before the interceptor runs.
8. **Response** includes the request ID, which matches the corresponding terminal log entries.

[NestJS request lifecycle documentation](https://docs.nestjs.com/faq/request-lifecycle)

## Try the flow

Run these commands in PowerShell while the API is running. Compare the `X-Request-Id` header from each response with the server logs.

```powershell
curl.exe -i http://localhost:3000/api/products
curl.exe -i -X POST -H 'Content-Type: application/json' -d '{}' http://localhost:3000/api/cart
curl.exe -i -X POST -H 'Content-Type: text/plain' -d '{}' http://localhost:3000/api/cart
curl.exe -i http://localhost:3000/api/products/999999
```

These requests demonstrate HTTP 200, 400, 415, and 404 in order. Use the local API URLs for the exercise. The copied HTML pages use the external Fake Store API.

---

## Project Structure

```
src/
├── main.ts
├── app.module.ts
├── products/
│   ├── products.module.ts
│   ├── products.controller.ts
│   ├── products.service.ts
│   ├── interfaces/product.interface.ts
│   └── dto/create-product.dto.ts
├── cart/
│   ├── cart.module.ts
│   ├── cart.controller.ts
│   ├── cart.service.ts
│   ├── interfaces/cart.interface.ts
│   └── dto/add-to-cart.dto.ts
├── users/
│   ├── users.module.ts
│   ├── users.controller.ts
│   ├── users.service.ts
│   ├── interfaces/user.interface.ts
│   └── dto/create-user.dto.ts
└── orders/
    ├── orders.module.ts
    ├── orders.controller.ts
    ├── orders.service.ts
    ├── interfaces/order.interface.ts
    └── dto/create-order.dto.ts
```

---

## API Endpoints

### Products — `/api/products`

| Method | Endpoint                   | Description                      |
|--------|----------------------------|----------------------------------|
| GET    | `/api/products`            | Get all products                 |
| GET    | `/api/products?category=kitchen` | Filter by category         |
| GET    | `/api/products/categories` | List all categories              |
| GET    | `/api/products/:id`        | Get single product               |
| POST   | `/api/products`            | Create a new product             |
| PATCH  | `/api/products/:id`        | Update a product                 |
| DELETE | `/api/products/:id`        | Delete a product                 |

**POST /api/products body:**
```json
{
  "title": "Ceramic Vase",
  "price": 19.99,
  "description": "Hand-thrown ceramic vase",
  "category": "decor",
  "image": "https://example.com/vase.jpg"
}
```

---

### Cart — `/api/cart`

| Method | Endpoint                            | Description              |
|--------|-------------------------------------|--------------------------|
| GET    | `/api/cart/:userId`                 | Get cart for a user      |
| POST   | `/api/cart`                         | Add item to cart         |
| DELETE | `/api/cart/:userId/item/:productId` | Remove item from cart    |
| DELETE | `/api/cart/:userId`                 | Clear entire cart        |

**POST /api/cart body:**
```json
{
  "userId": 1,
  "productId": 3,
  "quantity": 2
}
```

---

### Users — `/api/users`

| Method | Endpoint           | Description         |
|--------|--------------------|---------------------|
| GET    | `/api/users`       | Get all users       |
| GET    | `/api/users/:id`   | Get user by ID      |
| POST   | `/api/users`       | Register a user     |
| PATCH  | `/api/users/:id`   | Update a user       |
| DELETE | `/api/users/:id`   | Delete a user       |

**POST /api/users body:**
```json
{
  "username": "janedoe",
  "email": "jane@example.com",
  "password": "secret123",
  "name": { "firstname": "Jane", "lastname": "Doe" },
  "phone": "555-1234"
}
```

> Passwords are **not** returned in any response.

---

### Orders — `/api/orders`

| Method | Endpoint                       | Description               |
|--------|--------------------------------|---------------------------|
| GET    | `/api/orders`                  | Get all orders            |
| GET    | `/api/orders/user/:userId`     | Get orders for a user     |
| GET    | `/api/orders/:id`              | Get single order          |
| POST   | `/api/orders`                  | Place a new order         |
| PATCH  | `/api/orders/:id/status`       | Update order status       |

**POST /api/orders body:**
```json
{
  "userId": 1,
  "products": [
    { "productId": 1, "quantity": 2 },
    { "productId": 3, "quantity": 1 }
  ]
}
```

**PATCH /api/orders/:id/status body:**
```json
{ "status": "shipped" }
```

Valid statuses: `pending` → `processing` → `shipped` → `delivered`
