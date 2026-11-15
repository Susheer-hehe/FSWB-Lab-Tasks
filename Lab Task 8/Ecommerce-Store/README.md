# Harbor & Pine — NestJS Ecommerce API

A RESTful ecommerce backend built with **NestJS** using in-memory storage.  
No database, no authentication guards — pure service/controller/module pattern.

## Setup

```bash
npm install
npm run start:dev   # hot-reload dev server
npm run start       # production start
```

Server runs at `http://localhost:3000/api`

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
