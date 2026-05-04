const mongoose = require('mongoose');

const middlemanTransactionSchema = new mongoose.Schema({
  transactionId: {
    type: String,
    required: true,
    unique: true
  },
  verificationCode: {
    type: String,
    required: true
  },
  buyerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sellerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  sellerName: {
    type: String,
    required: true
  },
  buyerName: {
    type: String,
    required: true
  },
  itemDescription: {
    type: String,
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    default: 'EUR'
  },
  paymentMethod: {
    type: String,
    enum: ['bank-transfer', 'paypal', 'credit-card', 'crypto'],
    required: true
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'received', 'released', 'refunded'],
    default: 'pending'
  },
  deliveryMethod: {
    type: String,
    enum: ['pickup', 'courier', 'postal'],
    required: true
  },
  deliveryAddress: {
    type: String,
    required: true
  },
  trackingNumber: String,
  status: {
    type: String,
    enum: ['created', 'verified', 'in_transit', 'delivered', 'completed', 'disputed', 'cancelled'],
    default: 'created'
  },
  statusHistory: [{
    status: String,
    timestamp: {
      type: Date,
      default: Date.now
    },
    note: String
  }],
  verificationStatus: {
    type: String,
    enum: ['pending', 'verified', 'invalid'],
    default: 'pending'
  },
  verifiedAt: Date,
  disputeReason: String,
  disputeResolution: String,
  notes: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field on save
middlemanTransactionSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('MiddlemanTransaction', middlemanTransactionSchema);
