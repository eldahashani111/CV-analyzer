const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { body, validationResult } = require('express-validator');
const CVAnalysis = require('../models/CVAnalysis');
const User = require('../models/User');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads/cv');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF, DOC, and DOCX files are allowed.'), false);
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  },
  fileFilter: fileFilter
});

// POST /api/cv/analyze - Upload and analyze CV
router.post('/analyze', upload.single('cvFile'), [
  body('options.grammar').optional().isBoolean(),
  body('options.skills').optional().isBoolean(),
  body('options.experience').optional().isBoolean(),
  body('options.education').optional().isBoolean()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Create CV analysis record
    const cvAnalysis = new CVAnalysis({
      userId: req.user ? req.user.id : null, // Will be updated with auth middleware
      fileName: req.file.originalname,
      filePath: req.file.path,
      fileSize: req.file.size,
      fileType: req.file.mimetype,
      status: 'processing'
    });

    await cvAnalysis.save();

    // Process the CV analysis asynchronously
    processCVAnalysis(cvAnalysis.id, req.body.options || {});

    res.status(201).json({
      message: 'CV uploaded successfully',
      analysisId: cvAnalysis.id,
      status: 'processing'
    });

  } catch (error) {
    console.error('CV upload error:', error);
    res.status(500).json({ error: 'Failed to upload and analyze CV' });
  }
});

// GET /api/cv/analysis/:id - Get analysis results
router.get('/analysis/:id', async (req, res) => {
  try {
    const analysis = await CVAnalysis.findById(req.params.id);
    
    if (!analysis) {
      return res.status(404).json({ error: 'Analysis not found' });
    }

    // Check if user owns this analysis (will be updated with auth middleware)
    if (req.user && analysis.userId.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({
      id: analysis.id,
      fileName: analysis.fileName,
      status: analysis.status,
      results: analysis.analysisResults,
      createdAt: analysis.createdAt,
      processingTime: analysis.processingTime
    });

  } catch (error) {
    console.error('Get analysis error:', error);
    res.status(500).json({ error: 'Failed to get analysis results' });
  }
});

// GET /api/cv/analyses - Get user's analysis history
router.get('/analyses', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const analyses = await CVAnalysis.find(req.user ? { userId: req.user.id } : {})
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('fileName status overall createdAt processingTime');

    const total = await CVAnalysis.countDocuments(req.user ? { userId: req.user.id } : {});

    res.json({
      analyses,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Get analyses error:', error);
    res.status(500).json({ error: 'Failed to get analyses' });
  }
});

// DELETE /api/cv/analysis/:id - Delete analysis
router.delete('/analysis/:id', async (req, res) => {
  try {
    const analysis = await CVAnalysis.findById(req.params.id);
    
    if (!analysis) {
      return res.status(404).json({ error: 'Analysis not found' });
    }

    // Check ownership (will be updated with auth middleware)
    if (req.user && analysis.userId.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Delete file from filesystem
    if (fs.existsSync(analysis.filePath)) {
      fs.unlinkSync(analysis.filePath);
    }

    // Delete analysis record
    await CVAnalysis.findByIdAndDelete(req.params.id);

    res.json({ message: 'Analysis deleted successfully' });

  } catch (error) {
    console.error('Delete analysis error:', error);
    res.status(500).json({ error: 'Failed to delete analysis' });
  }
});

// CV Analysis Processing Function
async function processCVAnalysis(analysisId, options) {
  try {
    const analysis = await CVAnalysis.findById(analysisId);
    if (!analysis) return;

    const startTime = Date.now();

    // Update status to processing
    analysis.status = 'processing';
    await analysis.save();

    // Simulate CV analysis (in production, this would use AI/ML services)
    const results = await analyzeCVContent(analysis.filePath, options);

    // Update analysis with results
    analysis.analysisResults = results;
    analysis.status = 'completed';
    analysis.processingTime = Date.now() - startTime;
    await analysis.save();

  } catch (error) {
    console.error('CV processing error:', error);
    
    // Update status to failed
    await CVAnalysis.findByIdAndUpdate(analysisId, {
      status: 'failed',
      error: error.message || 'CV analysis failed',
      processedAt: new Date()
    });
  }
}

// Helper function to extract text from different file formats
async function extractTextFromFile(filePath, fileExt) {
  try {
    const fs = require('fs').promises;
    
    switch (fileExt) {
      case '.pdf':
        const pdfParse = require('pdf-parse');
        const pdfBuffer = await fs.readFile(filePath);
        const pdfData = await pdfParse(pdfBuffer);
        return pdfData.text;
        
      case '.doc':
      case '.docx':
        const mammoth = require('mammoth');
        const docBuffer = await fs.readFile(filePath);
        const docResult = await mammoth.extractRawText({ buffer: docBuffer });
        return docResult.value;
        
      case '.txt':
      default:
        return await fs.readFile(filePath, 'utf-8');
    }
  } catch (error) {
    console.error('Text extraction error:', error);
    throw new Error('Failed to extract text from file');
  }
}

// Helper function to call OpenAI API
async function callOpenAI(prompt) {
  const OpenAI = require('openai');
  
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });
  
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are a professional CV analyst. Always respond in valid JSON format and provide analysis in Albanian language.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 2000,
      temperature: 0.3
    });
    
    return completion.choices[0].message.content;
  } catch (error) {
    console.error('OpenAI API error:', error);
    throw new Error('Failed to call OpenAI API');
  }
}

module.exports = router;
