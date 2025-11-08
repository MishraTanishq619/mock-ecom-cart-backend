const mongoose = require('mongoose');

const receiptItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    qty: { type: Number, required: true },
  },
  { _id: false }
);

const receiptSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    items: { type: [receiptItemSchema], default: [] },
    total: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    buyerName: { type: String, required: true },
    buyerEmail: { type: String, required: true },
    // timestamp via createdAt
  },
  { timestamps: true }
);

module.exports = mongoose.model('Receipt', receiptSchema);
