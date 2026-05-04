const express = require('express');
const { body, validationResult } = require('express-validator');
const ScamCheck = require('../models/ScamCheck');

const router = express.Router();

// POST /api/scam/check - Check for scams
router.post('/check', [
  body('type').isIn(['text', 'url', 'email']).withMessage('Invalid check type'),
  body('content').notEmpty().withMessage('Content is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { type, content } = req.body;

    // Create scam check record
    const scamCheck = new ScamCheck({
      userId: req.user ? req.user.id : null, // Will be updated with auth middleware
      type,
      content,
      status: 'processing'
    });

    await scamCheck.save();

    // Process scam check asynchronously
    processScamCheck(scamCheck.id);

    res.status(201).json({
      message: 'Scam check initiated',
      checkId: scamCheck.id,
      status: 'processing'
    });

  } catch (error) {
    console.error('Scam check error:', error);
    res.status(500).json({ error: 'Failed to initiate scam check' });
  }
});

// GET /api/scam/check/:id - Get scam check results
router.get('/check/:id', async (req, res) => {
  try {
    const check = await ScamCheck.findById(req.params.id);
    
    if (!check) {
      return res.status(404).json({ error: 'Scam check not found' });
    }

    // Check if user owns this check (will be updated with auth middleware)
    if (req.user && check.userId.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({
      id: check.id,
      type: check.type,
      content: check.content.substring(0, 200) + (check.content.length > 200 ? '...' : ''),
      status: check.status,
      results: check.analysisResults,
      createdAt: check.createdAt,
      processingTime: check.processingTime
    });

  } catch (error) {
    console.error('Get scam check error:', error);
    res.status(500).json({ error: 'Failed to get scam check results' });
  }
});

// GET /api/scam/checks - Get user's scam check history
router.get('/checks', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const checks = await ScamCheck.find(req.user ? { userId: req.user.id } : {})
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('type status riskScore createdAt processingTime')
      .populate('analysisResults.riskScore');

    const total = await ScamCheck.countDocuments(req.user ? { userId: req.user.id } : {});

    res.json({
      checks,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Get scam checks error:', error);
    res.status(500).json({ error: 'Failed to get scam checks' });
  }
});

// DELETE /api/scam/check/:id - Delete scam check
router.delete('/check/:id', async (req, res) => {
  try {
    const check = await ScamCheck.findById(req.params.id);
    
    if (!check) {
      return res.status(404).json({ error: 'Scam check not found' });
    }

    // Check ownership (will be updated with auth middleware)
    if (req.user && check.userId.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await ScamCheck.findByIdAndDelete(req.params.id);

    res.json({ message: 'Scam check deleted successfully' });

  } catch (error) {
    console.error('Delete scam check error:', error);
    res.status(500).json({ error: 'Failed to delete scam check' });
  }
});

// Scam Check Processing Function
async function processScamCheck(checkId) {
  try {
    const check = await ScamCheck.findById(checkId);
    if (!check) return;

    const startTime = Date.now();

    // Update status to processing
    check.status = 'processing';
    await check.save();

    // Analyze content for scams
    const results = await analyzeScamContent(check.type, check.content);

    // Update check with results
    check.analysisResults = results;
    check.status = 'completed';
    check.processingTime = Date.now() - startTime;
    await check.save();

  } catch (error) {
    console.error('Scam processing error:', error);
    
    // Update status to failed
    await ScamCheck.findByIdAndUpdate(checkId, {
      status: 'failed',
      error: error.message || 'Scam analysis failed',
      processedAt: new Date()
    });
  }
}

// Real AI scam detection using OpenAI API
async function performScamAnalysis(checkId, content, type) {
    try {
        // Call OpenAI API for scam analysis
        const analysisPrompt = `
        Analyze this content for potential scams and fraud. Provide a comprehensive risk assessment in Albanian language.
        
        Content Type: ${type}
        Content: ${content}
        
        Analyze for:
        1. Suspicious keywords and phrases
        2. Urgency tactics
        3. Requests for personal/financial information
        4. Unrealistic promises
        5. Poor grammar or formatting
        6. URL/email analysis if applicable
        7. Overall scam likelihood
        
        Provide the response in JSON format with the following structure:
        {
            "riskScore": 0-100,
            "riskLevelText": "Low Risk/Medium Risk/High Risk",
            "riskLevelClass": "safe/warning/danger",
            "details": [
                {
                    "type": "safe/warning/danger",
                    "title": "title in Albanian",
                    "description": "detailed description in Albanian"
                }
            ]
        }
        
        Be thorough and provide specific, actionable feedback in Albanian language.
        `;
        
        const openaiResponse = await callOpenAI(analysisPrompt);
        
        // Parse the AI response
        let analysisResults;
        try {
            analysisResults = JSON.parse(openaiResponse);
        } catch (parseError) {
            console.error('Failed to parse AI response:', parseError);
            throw new Error('Invalid AI response format');
        }
        
        // Validate the response structure
        if (!analysisResults.riskScore || !analysisResults.details) {
            throw new Error('Invalid AI response structure');
        }
        
        // Update check with results
        await ScamCheck.findByIdAndUpdate(checkId, {
            status: 'completed',
            results: analysisResults,
            processedAt: new Date()
        });
        
    } catch (error) {
        console.error('Scam analysis error:', error);
        await ScamCheck.findByIdAndUpdate(checkId, {
            status: 'failed',
            error: error.message || 'Scam analysis failed',
            processedAt: new Date()
        });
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
                    content: 'You are a professional fraud detection expert. Always respond in valid JSON format and provide analysis in Albanian language.'
                },
                {
                    role: 'user',
                    content: prompt
                }
            ],
            max_tokens: 1500,
            temperature: 0.2
        });
        
        return completion.choices[0].message.content;
    } catch (error) {
        console.error('OpenAI API error:', error);
        throw new Error('Failed to call OpenAI API');
    }
}

module.exports = router;
