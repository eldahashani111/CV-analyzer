const mongoose = require('mongoose');

const scamCheckSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['text', 'url', 'email'],
    required: true
  },
  content: {
    type: String,
    required: true
  },
  analysisResults: {
    riskScore: {
      type: Number,
      min: 0,
      max: 100
    },
    riskLevel: {
      type: String,
      enum: ['low', 'medium', 'high']
    },
    riskLevelText: String,
    details: [{
      type: {
        type: String,
        enum: ['safe', 'warning', 'danger']
      },
      title: String,
      description: String
    }],
    suspiciousKeywords: [String],
    recommendations: [String]
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending'
  },
  processingTime: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ScamCheck', scamCheckSchema);
