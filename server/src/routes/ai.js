const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const prisma = require('../prisma/client');
const { generateRecommendations } = require('../services/aiService');

// POST /api/ai/recommendations
// Body: { assessmentId }
// No URLs needed — the prompt is built automatically from the assessment's
// own scores, gaps, and company context.
router.post('/recommendations', authenticate, async (req, res, next) => {
  try {
    const { assessmentId } = req.body;
    if (!assessmentId) {
      return res.status(400).json({ error: 'assessmentId is required' });
    }

    const recommendations = await generateRecommendations(assessmentId);
    res.json({ recommendations });
  } catch (err) {
    next(err);
  }
});

// GET /api/ai/recommendations/:id
router.get('/recommendations/:id', authenticate, async (req, res, next) => {
  try {
    const assessment = await prisma.assessment.findUnique({
      where: { id: req.params.id },
      select: { aiRecommendations: true },
    });

    if (!assessment) {
      return res.status(404).json({ error: 'Assessment not found' });
    }

    res.json({ recommendations: assessment.aiRecommendations });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
