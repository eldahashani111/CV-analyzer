const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  paymentId: {
    type: String,
    required: true,
    unique: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['cv-analysis', 'scam-check', 'middleman-fee', 'premium'],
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
  method: {
    type: String,
    enum: ['credit-card', 'debit-card', 'paypal', 'bank-transfer', 'crypto', 'apple-pay', 'google-pay'],
    required: true
  },
  email: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  cardDetails: {
    cardNumber: String,
    cardName: String,
    cardExpiry: String,
    cardCVC: String
  },
  transactionId: String,
  gatewayResponse: Object,
  failureReason: String,
  refundedAt: Date,
  refundAmount: Number,
  refundReason: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  processedAt: Date,
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Generate payment ID before saving
paymentSchema.pre('save', function(next) {
  if (this.isNew && !this.paymentId) {
    this.paymentId = 'PAY' + Date.now() + Math.random().toString(36).substr(2, 6).toUpperCase();
  }
  this.updatedAt = Date.now();
  next();
});

// Method to update status and processedAt
paymentSchema.methods.updateStatus = function(status, additionalData = {}) {
  this.status = status;
  if (status === 'completed') {
    this.processedAt = new Date();
  }
  if (additionalData.transactionId) {
    this.transactionId = additionalData.transactionId;
  }
  if (additionalData.gatewayResponse) {
    this.gatewayResponse = additionalData.gatewayResponse;
  }
  if (additionalData.failureReason) {
    this.failureReason = additionalData.failureReason;
  }
  return this.save();
};

// Method to process refund
paymentSchema.methods.processRefund = function(refundAmount, refundReason) {
  this.status = 'refunded';
  this.refundedAt = new Date();
  this.refundAmount = refundAmount;
  this.refundReason = refundReason;
  return this.save();
};

// Static method to get payment statistics
paymentSchema.statics.getStats = function(userId, dateRange) {
  const match = userId ? { userId } : {};
  
  if (dateRange) {
    const now = new Date();
    let startDate;
    
    switch (dateRange) {
      case 'today':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      default:
        startDate = new Date(0);
    }
    
    match.createdAt = { $gte: startDate };
  }
  
  return this.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        total: { $sum: '$amount' }
      }
    }
  ]);
};

module.exports = mongoose.model('Payment', paymentSchema);
