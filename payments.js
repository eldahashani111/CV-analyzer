const express = require('express');
const { body, validationResult } = require('express-validator');
const Payment = require('../models/Payment');
const router = express.Router();

// POST /api/payments/process - Process a payment
router.post('/process', [
  body('type').isIn(['cv-analysis', 'scam-check', 'middleman-fee', 'premium']).withMessage('Invalid payment type'),
  body('amount').isNumeric().withMessage('Amount must be a number'),
  body('method').isIn(['credit-card', 'debit-card', 'paypal', 'bank-transfer', 'crypto', 'apple-pay', 'google-pay']).withMessage('Invalid payment method'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('cardDetails').optional().isObject()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { type, amount, method, email, cardDetails } = req.body;

    // Create payment record
    const payment = new Payment({
      userId: req.user ? req.user.id : null, // Will be updated with auth middleware
      type,
      amount: parseFloat(amount),
      method,
      email,
      cardDetails: method === 'credit-card' ? cardDetails : null,
      status: 'pending'
    });

    await payment.save();

    // Process payment asynchronously
    processPaymentAsync(payment.id);

    res.status(201).json({
      message: 'Payment initiated successfully',
      paymentId: payment.paymentId,
      status: 'pending'
    });

  } catch (error) {
    console.error('Payment processing error:', error);
    res.status(500).json({ error: 'Failed to process payment' });
  }
});

// GET /api/payments/:paymentId - Get payment details
router.get('/:paymentId', async (req, res) => {
  try {
    const payment = await Payment.findOne({ paymentId: req.params.paymentId });
    
    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    // Check if user owns this payment (will be updated with auth middleware)
    if (req.user && payment.userId.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({
      paymentId: payment.paymentId,
      type: payment.type,
      amount: payment.amount,
      currency: payment.currency,
      method: payment.method,
      email: payment.email,
      status: payment.status,
      transactionId: payment.transactionId,
      createdAt: payment.createdAt,
      processedAt: payment.processedAt,
      failureReason: payment.failureReason
    });

  } catch (error) {
    console.error('Get payment error:', error);
    res.status(500).json({ error: 'Failed to get payment details' });
  }
});

// GET /api/payments/history - Get payment history
router.get('/history', async (req, res) => {
  try {
    const { filter = 'all', dateRange = 'all' } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build filter
    const match = req.user ? { userId: req.user.id } : {};
    
    if (filter !== 'all') {
      match.type = filter;
    }

    // Add date range filter
    if (dateRange !== 'all') {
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
      }
      
      if (startDate) {
        match.createdAt = { $gte: startDate };
      }
    }

    const payments = await Payment.find(match)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('paymentId type amount method status createdAt');

    const total = await Payment.countDocuments(match);

    res.json({
      payments,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Get payment history error:', error);
    res.status(500).json({ error: 'Failed to get payment history' });
  }
});

// GET /api/payments/stats - Get payment statistics
router.get('/stats', async (req, res) => {
  try {
    const { dateRange = 'all' } = req.query;
    const userId = req.user ? req.user.id : null;

    const stats = await Payment.getStats(userId, dateRange);
    
    res.json({
      stats,
      totalRevenue: stats.reduce((sum, stat) => sum + stat.total, 0),
      totalTransactions: stats.reduce((sum, stat) => sum + stat.count, 0)
    });

  } catch (error) {
    console.error('Get payment stats error:', error);
    res.status(500).json({ error: 'Failed to get payment statistics' });
  }
});

// POST /api/payments/:paymentId/refund - Process refund
router.post('/:paymentId/refund', [
  body('refundAmount').isNumeric().withMessage('Refund amount must be a number'),
  body('refundReason').notEmpty().withMessage('Refund reason is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { refundAmount, refundReason } = req.body;

    const payment = await Payment.findOne({ paymentId: req.params.paymentId });
    
    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    // Check if user owns this payment (will be updated with auth middleware)
    if (req.user && payment.userId.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (payment.status !== 'completed') {
      return res.status(400).json({ error: 'Only completed payments can be refunded' });
    }

    if (refundAmount > payment.amount) {
      return res.status(400).json({ error: 'Refund amount cannot exceed payment amount' });
    }

    await payment.processRefund(parseFloat(refundAmount), refundReason);

    res.json({
      message: 'Refund processed successfully',
      paymentId: payment.paymentId,
      refundAmount,
      refundReason,
      refundedAt: payment.refundedAt
    });

  } catch (error) {
    console.error('Refund processing error:', error);
    res.status(500).json({ error: 'Failed to process refund' });
  }
});

// Payment processing function (simulated)
async function processPaymentAsync(paymentId) {
  try {
    const payment = await Payment.findById(paymentId);
    if (!payment) return;

    // Update status to processing
    await payment.updateStatus('processing');

    // Simulate payment processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Simulate payment gateway response
    const success = Math.random() > 0.1; // 90% success rate for demo

    if (success) {
      // Generate mock transaction ID
      const transactionId = 'TXN' + Date.now() + Math.random().toString(36).substr(2, 8).toUpperCase();
      
      await payment.updateStatus('completed', {
        transactionId,
        gatewayResponse: {
          status: 'success',
          transactionId,
          processedAt: new Date().toISOString()
        }
      });
    } else {
      await payment.updateStatus('failed', {
        failureReason: 'Payment gateway declined the transaction'
      });
    }

  } catch (error) {
    console.error('Async payment processing error:', error);
    await Payment.findByIdAndUpdate(paymentId, {
      status: 'failed',
      failureReason: 'Internal server error'
    });
  }
}

module.exports = router;
