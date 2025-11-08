const express = require('express');
const CartItem = require('../models/CartItem');
const Product = require('../models/Product');
const Receipt = require('../models/Receipt');
const { validateName, validateEmail } = require('../utils/validators');

const router = express.Router();
const MOCK_USER_ID = 'mock-user';

// POST /api/checkout { name, email }
router.post('/', async (req, res, next) => {
  try {
    const { name, email } = req.body;
    if (!validateName(name) || !validateEmail(email)) {
      res.status(422);
      throw new Error('Invalid name or email');
    }

    const items = await CartItem.find({ userId: MOCK_USER_ID });
    if (items.length === 0) { res.status(400); throw new Error('Cart is empty'); }

    const productIds = items.map(i => i.productId);
    const products = await Product.find({ _id: { $in: productIds } });
    const productMap = new Map(products.map(p => [p._id.toString(), p]));

    // Validate stock again at checkout
    for (const ci of items) {
      const p = productMap.get(ci.productId.toString());
      if (!p) { res.status(400); throw new Error('A product in cart no longer exists'); }
      if (ci.qty > p.stock) { res.status(400); throw new Error(`Quantity for ${p.name} exceeds stock`); }
    }

    // Build receipt snapshot and total
    let total = 0;
    const snapshot = items.map(ci => {
      const p = productMap.get(ci.productId.toString());
      const lineTotal = p.price * ci.qty;
      total += lineTotal;
      return {
        productId: ci.productId,
        name: p.name,
        price: p.price,
        qty: ci.qty,
      };
    });

    const receipt = await Receipt.create({
      userId: MOCK_USER_ID,
      items: snapshot,
      total,
      currency: 'INR',
      buyerName: name.trim(),
      buyerEmail: email.trim(),
    });

    // Clear cart
    await CartItem.deleteMany({ userId: MOCK_USER_ID });

    res.status(201).json({ receiptId: receipt._id });
  } catch (err) { next(err); }
});

module.exports = router;
