// server/src/routes/ai.js
// AI recommendations endpoint

const express = require('express')
const prisma   = require('../prisma/client')
const { authenticate }          = require('../middleware/auth')
const { generateRecommendations } = require('../services/aiService')

const router = express.Router()
router.use(authenticate)

// POST /api/ai/recommendations
// Accepts: { assessmentId, urls: [...], gaps: [...] }
// Returns: { recommendations: "text..." }
router.post('/recommendations', async (req, res, next) => {
  try {
    const { assessmentId, urls, gaps } = req.body

    // ── Validate input ─────────────────────────────────────────
    if (!assessmentId) {
      return res.status(400).json({ message: 'assessmentId is required' })
    }
    if (!urls || !Array.isArray(urls) || urls.length === 0) {
      return res.status(400).json({ message: 'At least one URL is required' })
    }
    if (urls.length > 3) {
      return res.status(400).json({ message: 'Maximum 3 URLs allowed' })
    }
    if (!gaps || !Array.isArray(gaps) || gaps.length === 0) {
      return res.status(400).json({ message: 'Gaps data is required' })
    }

    // Basic URL validation
    const urlPattern = /^https?:\/\/.+/
    for (const url of urls) {
      if (!urlPattern.test(url)) {
        return res.status(400).json({ message: `Invalid URL: ${url}` })
      }
    }

    // ── Get company info from assessment ───────────────────────
    const assessment = await prisma.assessment.findUnique({
      where:   { id: assessmentId },
      include: { company: true },
    })
    if (!assessment) {
      return res.status(404).json({ message: 'Assessment not found' })
    }

    // ── Call Gemini ────────────────────────────────────────────
    const recommendations = await generateRecommendations({
      companyName: assessment.company.name,
      sector:      assessment.company.sector,
      gaps,
      urls,
    })

    // ── Save AI recommendations to the assessment record ───────
    await prisma.assessment.update({
      where: { id: assessmentId },
      data:  { aiRecommendations: recommendations },
    })

    res.json({ recommendations })
  } catch (err) {
    console.error('AI recommendation error:', err.message)

    // Handle Gemini-specific errors gracefully
    if (err.message?.includes('API_KEY')) {
      return res.status(500).json({ message: 'Gemini API key is invalid or missing. Check server/.env' })
    }
    if (err.message?.includes('quota') || err.message?.includes('RATE')) {
      return res.status(429).json({ message: 'Gemini API rate limit reached. Please wait a moment and try again.' })
    }

    next(err)
  }
})

// GET /api/ai/recommendations/:assessmentId
// Returns saved AI recommendations for an assessment
router.get('/recommendations/:assessmentId', async (req, res, next) => {
  try {
    const assessment = await prisma.assessment.findUnique({
      where:  { id: req.params.assessmentId },
      select: { aiRecommendations: true },
    })
    if (!assessment) {
      return res.status(404).json({ message: 'Assessment not found' })
    }
    res.json({ recommendations: assessment.aiRecommendations ?? null })
  } catch (err) { next(err) }
})

module.exports = router
