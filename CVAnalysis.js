const mongoose = require('mongoose');

const cvAnalysisSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fileName: {
    type: String,
    required: true
  },
  filePath: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  fileType: {
    type: String,
    required: true
  },
  analysisResults: {
    overall: {
      type: Number,
      min: 0,
      max: 100
    },
    sections: [{
      title: String,
      score: {
        type: Number,
        min: 0,
        max: 100
      },
      feedback: String,
      suggestions: [String]
    }],
    grammar: {
      score: Number,
      errors: [String]
    },
    skills: {
      score: Number,
      detectedSkills: [String],
      missingSkills: [String]
    },
    experience: {
      score: Number,
      totalYears: Number,
      consistency: String
    },
    education: {
      score: Number,
      degrees: [String],
      institutions: [String]
    }
  },
  processingTime: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('CVAnalysis', cvAnalysisSchema);
