const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { body, validationResult } = require('express-validator');
const MiddlemanTransaction = require('../models/MiddlemanTransaction');
const User = require('../models/User');

const router = express.Router();

// POST /api/middleman/create - Create a new transaction
router.post('/create', [
  body('buyerName').notEmpty().withMessage('Buyer name is required'),
  body('sellerName').notEmpty().withMessage('Seller name is required'),
  body('itemDescription').notEmpty().withMessage('Item description is required'),
  body('amount').isNumeric().withMessage('Amount must be a number'),
  body('paymentMethod').isIn(['bank-transfer', 'paypal', 'credit-card', 'crypto']).withMessage('Invalid payment method'),
  body('deliveryMethod').isIn(['pickup', 'courier', 'postal']).withMessage('Invalid delivery method'),
  body('deliveryAddress').notEmpty().withMessage('Delivery address is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      buyerName,
      sellerName,
      itemDescription,
      amount,
      paymentMethod,
      deliveryMethod,
      deliveryAddress
    } = req.body;

    // Generate unique transaction ID and verification code
    const transactionId = 'TX' + Date.now() + Math.random().toString(36).substr(2, 6).toUpperCase();
    const verificationCode = Math.random().toString().substr(2, 6);

    // Create transaction
    const transaction = new MiddlemanTransaction({
      transactionId,
      verificationCode,
      buyerId: req.user ? req.user.id : null, // Will be updated with auth middleware
      buyerName,
      sellerName,
      itemDescription,
      amount: parseFloat(amount),
      paymentMethod,
      deliveryMethod,
      deliveryAddress
    });

    await transaction.save();

    // Add initial status to history
    transaction.statusHistory.push({
      status: 'created',
      note: 'Transaction created successfully'
    });
    await transaction.save();

    res.status(201).json({
      message: 'Transaction created successfully',
      transactionId,
      verificationCode,
      status: 'created'
    });

  } catch (error) {
    console.error('Create transaction error:', error);
    res.status(500).json({ error: 'Failed to create transaction' });
  }
});

// POST /api/middleman/verify - Verify a transaction
router.post('/verify', [
  body('transactionId').notEmpty().withMessage('Transaction ID is required'),
  body('verificationCode').isLength({ min: 6, max: 6 }).withMessage('Verification code must be 6 digits')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { transactionId, verificationCode } = req.body;

    const transaction = await MiddlemanTransaction.findOne({ transactionId });
    
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    // Check verification code
    if (transaction.verificationCode !== verificationCode) {
      return res.status(400).json({ error: 'Invalid verification code' });
    }

    // Update verification status
    transaction.verificationStatus = 'verified';
    transaction.verifiedAt = new Date();
    
    // Add to status history
    transaction.statusHistory.push({
      status: 'verified',
      note: 'Transaction verified successfully'
    });

    await transaction.save();

    res.json({
      message: 'Transaction verified successfully',
      transactionId,
      status: 'verified',
      verifiedAt: transaction.verifiedAt
    });

  } catch (error) {
    console.error('Verify transaction error:', error);
    res.status(500).json({ error: 'Failed to verify transaction' });
  }
});

// GET /api/middleman/track/:transactionId - Track transaction status
router.get('/track/:transactionId', async (req, res) => {
  try {
    const transaction = await MiddlemanTransaction.findOne({ 
      transactionId: req.params.transactionId 
    });

    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    // Build tracking timeline
    const timeline = [
      {
        status: 'completed',
        title: 'Transaction Created',
        time: transaction.createdAt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        date: transaction.createdAt.toLocaleDateString(),
        description: 'Transaction has been created and is awaiting verification'
      }
    ];

    // Add verification step if verified
    if (transaction.verifiedAt) {
      timeline.push({
        status: 'completed',
        title: 'Transaction Verified',
        time: transaction.verifiedAt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        date: transaction.verifiedAt.toLocaleDateString(),
        description: 'Transaction has been verified by both parties'
      });
    }

    // Add payment received step
    if (transaction.paymentStatus === 'received') {
      timeline.push({
        status: 'completed',
        title: 'Payment Received',
        time: '11:00',
        description: 'Payment has been received and is being held in escrow'
      });
    }

    // Add shipping steps based on delivery method
    if (transaction.status === 'in_transit' || transaction.status === 'delivered' || transaction.status === 'completed') {
      timeline.push({
        status: 'completed',
        title: 'Item Shipped',
        time: '11:30',
        description: `Item has been shipped via ${transaction.deliveryMethod}`
      });
    }

    if (transaction.status === 'delivered' || transaction.status === 'completed') {
      timeline.push({
        status: 'completed',
        title: 'Item Delivered',
        time: '14:00',
        description: 'Item has been delivered to the buyer'
      });
    }

    // Add current status as active step
    const currentStep = {
      status: 'active',
      title: getCurrentStatusTitle(transaction.status),
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      description: getCurrentStatusDescription(transaction.status)
    };

    if (!['completed', 'cancelled'].includes(transaction.status)) {
      timeline.push(currentStep);
    }

    res.json({
      transactionId: transaction.transactionId,
      status: transaction.status,
      statusText: getStatusText(transaction.status),
      verificationStatus: transaction.verificationStatus,
      paymentStatus: transaction.paymentStatus,
      trackingNumber: transaction.trackingNumber,
      lastUpdated: transaction.updatedAt,
      timeline,
      details: {
        buyerName: transaction.buyerName,
        sellerName: transaction.sellerName,
        itemDescription: transaction.itemDescription,
        amount: transaction.amount,
        currency: transaction.currency,
        paymentMethod: transaction.paymentMethod,
        deliveryMethod: transaction.deliveryMethod,
        deliveryAddress: transaction.deliveryAddress
      }
    });

  } catch (error) {
    console.error('Track transaction error:', error);
    res.status(500).json({ error: 'Failed to track transaction' });
  }
});

// GET /api/middleman/transactions - Get user's transactions
router.get('/transactions', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = req.user ? { 
      $or: [{ buyerId: req.user.id }, { sellerId: req.user.id }] 
    } : {};

    const transactions = await MiddlemanTransaction.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('transactionId buyerName sellerName amount status createdAt verificationStatus');

    const total = await MiddlemanTransaction.countDocuments(filter);

    res.json({
      transactions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ error: 'Failed to get transactions' });
  }
});

// PUT /api/middleman/transaction/:transactionId/status - Update transaction status
router.put('/transaction/:transactionId/status', [
  body('status').isIn(['verified', 'in_transit', 'delivered', 'completed', 'disputed', 'cancelled']).withMessage('Invalid status'),
  body('note').optional().isString()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { status, note } = req.body;

    const transaction = await MiddlemanTransaction.findOne({ 
      transactionId: req.params.transactionId 
    });

    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    // Check if user can update this transaction (will be updated with auth middleware)
    if (req.user && 
        transaction.buyerId.toString() !== req.user.id && 
        transaction.sellerId?.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Validate status transitions
    if (!isValidStatusTransition(transaction.status, status)) {
      return res.status(400).json({ error: 'Invalid status transition' });
    }

    // Update status
    transaction.status = status;
    
    // Add to status history
    transaction.statusHistory.push({
      status,
      note: note || `Status updated to ${status}`
    });

    // Handle specific status logic
    if (status === 'in_transit') {
      transaction.trackingNumber = 'TRK' + Date.now();
    } else if (status === 'completed') {
      transaction.paymentStatus = 'released';
    }

    await transaction.save();

    res.json({
      message: 'Transaction status updated successfully',
      status,
      transactionId: transaction.transactionId
    });

  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ error: 'Failed to update transaction status' });
  }
});

// Helper functions
function getCurrentStatusTitle(status) {
  const titles = {
    'created': 'Awaiting Verification',
    'verified': 'Verified - Awaiting Payment',
    'in_transit': 'Item in Transit',
    'delivered': 'Delivered - Awaiting Confirmation',
    'completed': 'Transaction Completed',
    'disputed': 'Transaction Under Review',
    'cancelled': 'Transaction Cancelled'
  };
  return titles[status] || 'Processing';
}

function getCurrentStatusDescription(status) {
  const descriptions = {
    'created': 'Transaction has been created and is awaiting verification',
    'verified': 'Transaction has been verified and payment is being processed',
    'in_transit': 'Item is currently in transit to the delivery address',
    'delivered': 'Item has been delivered, awaiting buyer confirmation',
    'completed': 'Transaction has been completed successfully',
    'disputed': 'Transaction is under review due to a dispute',
    'cancelled': 'Transaction has been cancelled'
  };
  return descriptions[status] || 'Processing transaction';
}

function getStatusText(status) {
  const statusTexts = {
    'created': 'Duke Pritur',
    'verified': 'I Verifikuar',
    'in_transit': 'Në Transitet',
    'delivered': 'I Dorëzuar',
    'completed': 'I Përfunduar',
    'disputed': 'Në Disputë',
    'cancelled': 'I Anulluar'
  };
  return statusTexts[status] || status;
}

function isValidStatusTransition(currentStatus, newStatus) {
  const validTransitions = {
    'created': ['verified', 'cancelled'],
    'verified': ['in_transit', 'cancelled'],
    'in_transit': ['delivered', 'disputed'],
    'delivered': ['completed', 'disputed'],
    'completed': [], // Final state
    'disputed': ['completed', 'cancelled'],
    'cancelled': [] // Final state
  };
  
  return validTransitions[currentStatus]?.includes(newStatus) || false;
}

module.exports = router;
