const express = require('express')
const prisma  = require('../prisma/client')
const { authenticate }                = require('../middleware/auth')
const { validate, responsesSchema }   = require('../middleware/validate')
const { calculateScores, getReadinessBand, getRecommendations } = require('../services/scoringEngine')
const { generateReport }              = require('../services/reportGenerator')

const router = express.Router()

router.use(authenticate)

// GET /api/assessments/company/:companyId — list all assessments for a company
router.get('/company/:companyId', async (req, res, next) => {
  try {
    const assessments = await prisma.assessment.findMany({
      where:   { companyId: req.params.companyId },
      orderBy: { createdAt: 'desc' },
      include: { scores: { where: { scope: 'overall' } } },
    })
    const result = assessments.map(a => ({
      ...a,
      overallScore: a.scores[0]?.score ?? null,
      scores: undefined,
    }))
    res.json(result)
  } catch (err) { next(err) }
})

// POST /api/assessments  — start a new assessment session
router.post('/', async (req, res, next) => {
  try {
    const { companyId } = req.body
    if (!companyId) return res.status(400).json({ message: 'companyId is required' })

    // Check if there's already an in-progress assessment for this company
    const existing = await prisma.assessment.findFirst({
      where: { companyId, status: 'IN_PROGRESS' }
    })
    if (existing) return res.json(existing)  // Resume existing session

    const assessment = await prisma.assessment.create({
      data: { companyId, userId: req.user.id, status: 'IN_PROGRESS' }
    })
    res.status(201).json(assessment)
  } catch (err) { next(err) }
})

// GET /api/assessments/:id
router.get('/:id', async (req, res, next) => {
  try {
    const assessment = await prisma.assessment.findUnique({
      where:   { id: req.params.id },
      include: { company: true, responses: true }
    })
    if (!assessment) return res.status(404).json({ message: 'Assessment not found' })
    res.json(assessment)
  } catch (err) { next(err) }
})

// POST /api/assessments/:id/responses  — save answers (auto-save)
router.post('/:id/responses', validate(responsesSchema), async (req, res, next) => {
  try {
    const { responses } = req.body  // [{ questionId, score, notes }]
    if (!Array.isArray(responses))
      return res.status(400).json({ message: 'responses must be an array' })

    // Upsert each response (insert or update if already exists)
    const saved = await Promise.all(
      responses.map(r =>
        prisma.response.upsert({
          where:  { assessmentId_questionId: { assessmentId: req.params.id, questionId: r.questionId } },
          update: { score: r.score, notes: r.notes ?? '' },
          create: { assessmentId: req.params.id, questionId: r.questionId, score: r.score, notes: r.notes ?? '' },
        })
      )
    )
    res.json({ saved: saved.length })
  } catch (err) { next(err) }
})

// POST /api/assessments/:id/submit  — submit and calculate scores
router.post('/:id/submit', async (req, res, next) => {
  try {
    const assessmentId = req.params.id

    // Get all responses for this assessment
    const responses = await prisma.response.findMany({
      where: { assessmentId },
    })

    // Get full question config (pillars → sections → questions)
    const pillars = await prisma.pillar.findMany({
      orderBy: { order: 'asc' },
      include: {
        sections: {
          orderBy: { order: 'asc' },
          include: { questions: { orderBy: { order: 'asc' } } }
        }
      }
    })

    // Calculate scores
    const { overallScore, pillarScores } = calculateScores(responses, pillars)

    // Save scores to database
    await prisma.score.upsert({
      where:  { assessmentId_scope: { assessmentId, scope: 'overall' } },
      update: { score: overallScore },
      create: { assessmentId, scope: 'overall', score: overallScore },
    })

    for (const ps of pillarScores) {
      await prisma.score.upsert({
        where:  { assessmentId_scope: { assessmentId, scope: ps.name } },
        update: { score: ps.score },
        create: { assessmentId, scope: ps.name, score: ps.score },
      })
    }

    // Mark as scored
    await prisma.assessment.update({
      where: { id: assessmentId },
      data:  { status: 'SCORED', submittedAt: new Date() },
    })

    res.json({ overallScore, pillarScores })
  } catch (err) { next(err) }
})

// GET /api/assessments/:id/results  — get full results
router.get('/:id/results', async (req, res, next) => {
  try {
    const assessmentId = req.params.id

    const assessment = await prisma.assessment.findUnique({
      where:   { id: assessmentId },
      include: {
        company:   true,
        responses: true,
        scores:    true,
      }
    })
    if (!assessment) return res.status(404).json({ message: 'Assessment not found' })

    const pillars = await prisma.pillar.findMany({
      orderBy: { order: 'asc' },
      include: {
        sections: {
          orderBy: { order: 'asc' },
          include: { questions: { orderBy: { order: 'asc' } } }
        }
      }
    })

    const { overallScore, pillarScores, strengths, gaps } = calculateScores(assessment.responses, pillars)
    const readiness      = getReadinessBand(overallScore)
    const recommendations = await getRecommendations(pillarScores, prisma)

    res.json({
      company:         assessment.company,
      overallScore,
      readiness,
      pillars:         pillarScores,
      strengths,
      gaps:            gaps.map(g => ({
        ...g,
        recommendation: recommendations.find(r => r.pillar === g.pillarName)?.recommendation ?? null,
      })),
      recommendations,
      submittedAt:     assessment.submittedAt,
    })
  } catch (err) { next(err) }
})

// GET /api/assessments/:id/report  — generate PDF
router.get('/:id/report', async (req, res, next) => {
  try {
    const assessmentId = req.params.id

    const assessment = await prisma.assessment.findUnique({
      where:   { id: assessmentId },
      include: { company: true, responses: true }
    })
    if (!assessment) return res.status(404).json({ message: 'Assessment not found' })

    const pillars = await prisma.pillar.findMany({
      orderBy: { order: 'asc' },
      include: {
        sections: {
          orderBy: { order: 'asc' },
          include: { questions: { orderBy: { order: 'asc' } } }
        }
      }
    })

    const { overallScore, pillarScores, strengths, gaps } = calculateScores(assessment.responses, pillars)
    const readiness       = getReadinessBand(overallScore)
    const recommendations = await getRecommendations(pillarScores, prisma)

    const pdfBuffer = await generateReport({
      company:         assessment.company,
      overallScore,
      readiness,
      pillars:         pillarScores,
      strengths,
      gaps,
      recommendations,
      submittedAt:     assessment.submittedAt ?? new Date(),
    })

    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', `attachment; filename="ERA_Report.pdf"`)
    res.send(pdfBuffer)
  } catch (err) { next(err) }
})

module.exports = router
