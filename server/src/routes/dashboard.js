const express = require('express')
const prisma  = require('../prisma/client')
const { authenticate } = require('../middleware/auth')

const router = express.Router()

router.use(authenticate)

// GET /api/dashboard/stats
router.get('/stats', async (req, res, next) => {
  try {
    const [totalCompanies, totalAssessments, scores] = await Promise.all([
      prisma.company.count(),
      prisma.assessment.count({ where: { status: 'SCORED' } }),
      prisma.score.findMany({ where: { scope: 'overall' } }),
    ])

    const avgScore    = scores.length > 0
      ? scores.reduce((s, r) => s + r.score, 0) / scores.length
      : 0
    const needAttention = scores.filter(s => s.score < 40).length

    res.json({ totalCompanies, totalAssessments, avgScore, needAttention })
  } catch (err) { next(err) }
})

module.exports = router
