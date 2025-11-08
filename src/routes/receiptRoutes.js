const express = require('express');
const Receipt = require('../models/Receipt');

const router = express.Router();
const MOCK_USER_ID = 'mock-user';

// GET /api/receipts  (optional pagination via ?page=1&limit=10)
router.get('/', async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 0; // 0 -> no pagination
    const query = { userId: MOCK_USER_ID };

    let q = Receipt.find(query).sort({ createdAt: -1 });
    if (limit > 0) {
      q = q.skip((page - 1) * limit).limit(limit);
    }

    const [receipts, total] = await Promise.all([
      q.exec(),
      Receipt.countDocuments(query)
    ]);

    res.json({
      total,
      page: limit > 0 ? page : null,
      limit: limit > 0 ? limit : null,
      data: receipts.map(r => ({
        _id: r._id,
        createdAt: r.createdAt,
        total: r.total,
        currency: r.currency,
        buyerName: r.buyerName,
        buyerEmail: r.buyerEmail,
        items: r.items,
      }))
    });
  } catch (err) { next(err); }
});

// GET /api/receipts/:id
router.get('/:id', async (req, res, next) => {
  try {
    const receipt = await Receipt.findOne({ _id: req.params.id, userId: MOCK_USER_ID });
    if (!receipt) { res.status(404); throw new Error('Receipt not found'); }
    res.json({
      _id: receipt._id,
      createdAt: receipt.createdAt,
      total: receipt.total,
      currency: receipt.currency,
      buyerName: receipt.buyerName,
      buyerEmail: receipt.buyerEmail,
      items: receipt.items,
    });
  } catch (err) { next(err); }
});

module.exports = router;
