const express = require('express');
const Product = require('../models/Product');
const CartItem = require('../models/CartItem');
const { validateQuantity } = require('../utils/validators');

const router = express.Router();
const MOCK_USER_ID = 'mock-user';

// GET /api/cart - expanded details
router.get('/', async (req, res, next) => {
  try {
    const items = await CartItem.find({ userId: MOCK_USER_ID });
    const productIds = items.map(i => i.productId);
    const products = await Product.find({ _id: { $in: productIds } });
    const productMap = new Map(products.map(p => [p._id.toString(), p]));

    let total = 0;
    const expanded = items.map(ci => {
      const p = productMap.get(ci.productId.toString());
      const lineTotal = p.price * ci.qty;
      total += lineTotal;
      return {
        productId: ci.productId,
        name: p.name,
        price: p.price,
        description: p.description,
        stock: p.stock,
        qty: ci.qty,
        lineTotal,
      };
    });

    res.json({ items: expanded, total });
  } catch (err) { next(err); }
});

// POST /api/cart { productId, qty }
router.post('/', async (req, res, next) => {
  try {
    const { productId, qty } = req.body;
    if (!productId || !validateQuantity(qty)) {
      res.status(400);
      throw new Error('Invalid productId or quantity');
    }
    const product = await Product.findById(productId);
    if (!product) { res.status(404); throw new Error('Product not found'); }
    if (qty > product.stock) { res.status(400); throw new Error('Quantity exceeds available stock'); }

    const existing = await CartItem.findOne({ userId: MOCK_USER_ID, productId });
    if (existing) {
      const newQty = existing.qty + qty;
      if (newQty > product.stock) { res.status(400); throw new Error('Quantity exceeds available stock'); }
      existing.qty = newQty;
      await existing.save();
      return res.status(200).json({ message: 'Quantity updated', qty: existing.qty });
    }

    await CartItem.create({ userId: MOCK_USER_ID, productId, qty });
    res.status(201).json({ message: 'Added to cart' });
  } catch (err) { next(err); }
});

// PUT /api/cart/:productId { qty }
router.put('/:productId', async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { qty } = req.body;
    if (!validateQuantity(qty)) { res.status(400); throw new Error('Invalid quantity'); }
    const product = await Product.findById(productId);
    if (!product) { res.status(404); throw new Error('Product not found'); }
    if (qty > product.stock) { res.status(400); throw new Error('Quantity exceeds available stock'); }

    const item = await CartItem.findOne({ userId: MOCK_USER_ID, productId });
    if (!item) { res.status(404); throw new Error('Item not in cart'); }
    item.qty = qty;
    await item.save();
    res.json({ message: 'Quantity updated', qty });
  } catch (err) { next(err); }
});

// DELETE /api/cart/:productId
router.delete('/:productId', async (req, res, next) => {
  try {
    const { productId } = req.params;
    const item = await CartItem.findOneAndDelete({ userId: MOCK_USER_ID, productId });
    if (!item) { res.status(404); throw new Error('Item not in cart'); }
    res.json({ message: 'Item removed' });
  } catch (err) { next(err); }
});

module.exports = router;
