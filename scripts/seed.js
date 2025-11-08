require('dotenv').config();
const { connectDB } = require('../src/config/db');
const Product = require('../src/models/Product');

async function run() {
  await connectDB();
  const count = await Product.countDocuments();
  if (count > 0) {
    console.log(`Products already present: ${count}`);
    process.exit(0);
  }

  const products = [
    { name: 'Wireless Earbuds', price: 1499.0, description: 'Bluetooth 5.3 with ENC', stock: 25 },
    { name: 'Laptop Stand', price: 899.5, description: 'Aluminium, adjustable', stock: 30 },
    { name: 'USB-C Cable 1m', price: 199.0, description: 'Fast charge 60W', stock: 100 },
    { name: 'Mechanical Keyboard', price: 3499.99, description: 'Red switches', stock: 15 },
    { name: 'Wireless Mouse', price: 699.0, description: 'Ergonomic, 1600 DPI', stock: 40 },
    { name: 'Notebook A5', price: 99.0, description: 'Ruled, 160 pages', stock: 200 },
  ];

  await Product.insertMany(products);
  console.log('Seeded products:', products.length);
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
