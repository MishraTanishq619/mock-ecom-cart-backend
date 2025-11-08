# Mock E-Com Cart Backend

Node + Express + MongoDB backend for the internship assignment (shopping cart). Provides product listing, cart management, and checkout producing stored receipts.

## Tech Stack
- Node.js / Express
- MongoDB (Atlas) via Mongoose
- JavaScript (CommonJS)
- ESLint (recommended rules)

## Environment Variables
Copy `.env.example` to `.env` and fill in:
```
PORT=5000
MONGODB_URI=your_atlas_connection_string
```
Optional: `MONGODB_DB` if you need to specify database name explicitly.

## Install & Run
```bash
npm install
npm run seed   # (will create if no products) - create script after dependencies
npm run dev    # start server with nodemon
```

## Scripts (add after deps installed)
Add these to `package.json` if missing:
```json
"scripts": {
  "start": "node server.js",
  "dev": "nodemon server.js",
  "seed": "node scripts/seed.js",
  "lint": "eslint ."
}
```

## API Endpoints
### GET /api/products
Returns array of products.

### GET /api/cart
Returns `{ items: [ { productId, name, price, description, stock, qty, lineTotal } ], total }`.

### POST /api/cart
Body: `{ productId, qty }` (qty integer >0, qty+existing <= stock). Adds or increments.

### PUT /api/cart/:productId
Body: `{ qty }` new quantity (<= stock). Updates existing cart item.

### DELETE /api/cart/:productId
Removes item from cart.

### POST /api/checkout
Body: `{ name, email }` (name length >=3; basic email regex). Creates receipt, clears cart, returns `{ receiptId }`.

### GET /api/receipts
Returns list: `{ total, page, limit, data: [ { _id, createdAt, total, currency, buyerName, buyerEmail, items: [ { productId, name, price, qty } ] } ] }` (pagination optional via `?page=&limit=`; omit page/limit if not provided).

### GET /api/receipts/:id
Returns one receipt with same shape as an item in `data`.

## Models
- Product: name, price (float), description, stock.
- CartItem: userId (mock-user), productId, qty.
- Receipt: userId, items snapshot (name, price, qty), total, currency (INR), buyerName, buyerEmail, timestamps.

## Validation & Errors
Validation failures respond with appropriate 400/422 and `{ message, type: 'validation' }`. Server errors: `{ message, type: 'server' }`.

## Seeding
Run `npm run seed` once after setting `MONGODB_URI`.

## Future Enhancements
- Add receipt retrieval endpoint.
- Add product pagination.
- Add stock deduction on checkout.

## License
None specified (internal assignment).
