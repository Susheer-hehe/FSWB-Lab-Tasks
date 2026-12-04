# Lab Task 10 — Harbor & Pine with PostgreSQL

This lab extends the Task 9 NestJS store with PostgreSQL. Products, users, signed-in carts, and orders are saved in the database. The original storefront is served by NestJS and uses the local API.

## Run the store

1. Start PostgreSQL and create an empty database named `harbor_pine_lab10` in pgAdmin or with `createdb -h localhost -U postgres harbor_pine_lab10`.
2. In the `Lab Task 10/Ecommerce-Store` folder, run `Copy-Item .env.example .env` in PowerShell. Edit `.env` so `DATABASE_URL` matches your PostgreSQL username, password, host, and port.
3. Install dependencies and start the store.

```powershell
npm ci
npm run start:dev
```

The app creates the tables and seeds the six Task 9 products and a demo account on its first successful start.

Open [the storefront](http://localhost:3000). Sign in with the demo username `johnd` and password `secret123`, or create a test account on the sign-up page.

## Verify persistence

1. Sign in, add a product to the cart, and restart NestJS. Reload the cart and check that the item is still there.
2. Place a test order and note the order ID. The checkout saves the order and clears the signed-in cart in one transaction.
3. Restart NestJS again and request `GET /api/orders/<id>`. The saved order should still be available.

Guest carts are kept in the browser until sign-in. The checkout places test orders and does not process payments. This is a local lab app. Its API takes user IDs directly, so use demo data.

## Database and API

`src/database/001-initial.sql` contains the schema and seed data. PostgreSQL foreign keys connect carts to users and cart items to products. Orders keep a copy of product IDs and quantities at checkout. Users with order history receive HTTP 409 if deleted.

Task 9's `/api/products`, `/api/users`, `/api/cart`, and `/api/orders` routes still use the NestJS request lifecycle and return an `X-Request-Id`. The storefront also uses these endpoints.

- `POST /api/users/login` checks a username and password against the stored password hash.
- `PATCH /api/cart/:userId/item/:productId` sets the quantity from `{ "quantity": 2 }`.
- `POST /api/orders/checkout` places an order from the saved cart using `{ "userId": 1 }`.

Adding an item or creating an order requires existing user and product IDs. The database generates IDs for new products, users, and orders.
