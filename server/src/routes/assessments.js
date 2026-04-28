const express = require('express')
const prisma   = require('../prisma/client')
const { authenticate }              = require('../middleware/auth')
const { validate, responsesSchema } = require('../middleware/validate')
const { calculateScores, getReadinessBand, getRecommendations } = require('../services/scoringEngine')
const { generateReport }            = require('../services/reportGenerator')

const router = express.Router()
router.use(authenticate)

// ── Helper: get full pillar config ───────────────────────────────────────────
async function getPillars() {
  return prisma.pillar.findMany({
    orderBy: { order: 'asc' },
    include: {
      sections: {
        orderBy: { order: 'asc' },
        include: { questions: { orderBy: { order: 'asc' } } },
      },
    },
  })
}

// ── GET /api/assessments/company/:companyId ──────────────────────────────────
// List all assessments for a company (history)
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
      scores:       undefined,
    }))
    res.json(result)
  } catch (err) { next(err) }
})

// ── POST /api/assessments ─────────────────────────────────────────────────────
// Start or resume an assessment for a company
router.post('/', async (req, res, next) => {
  try {
    const { companyId } = req.body
    if (!companyId) return res.status(400).json({ message: 'companyId is required' })

    // Resume existing in-progress assessment if one exists
    const existing = await prisma.assessment.findFirst({
      where: { companyId, status: 'IN_PROGRESS' },
    })
    if (existing) return res.json(existing)

    const assessment = await prisma.assessment.create({
      data: { companyId, userId: req.user.id, status: 'IN_PROGRESS' },
    })
    res.status(201).json(assessment)
  } catch (err) { next(err) }
})

// ── GET /api/assessments/:id ──────────────────────────────────────────────────
router.get('/:id', async (req, res, next) => {
  try {
    const assessment = await prisma.assessment.findUnique({
  where:   { id: assessmentId },
  include: { company: true, responses: true },
  // aiRecommendations is already a direct field on Assessment
})
    if (!assessment) return res.status(404).json({ message: 'Assessment not found' })
    res.json(assessment)
  } catch (err) { next(err) }
})

// ── POST /api/assessments/:id/responses ──────────────────────────────────────
// Auto-save answers (upsert — insert or update if already answered)
router.post('/:id/responses', validate(responsesSchema), async (req, res, next) => {
  try {
    const { responses } = req.body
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

// ── POST /api/assessments/:id/submit ─────────────────────────────────────────
// Submit assessment and calculate + store all scores
router.post('/:id/submit', async (req, res, next) => {
  try {
    const assessmentId = req.params.id

    const [responses, pillars] = await Promise.all([
      prisma.response.findMany({ where: { assessmentId } }),
      getPillars(),
    ])

    const { overallScore, pillarScores } = calculateScores(responses, pillars)

    // Store overall score
    await prisma.score.upsert({
      where:  { assessmentId_scope: { assessmentId, scope: 'overall' } },
      update: { score: overallScore },
      create: { assessmentId, scope: 'overall', score: overallScore },
    })

    // Store individual pillar scores
    for (const ps of pillarScores) {
      await prisma.score.upsert({
        where:  { assessmentId_scope: { assessmentId, scope: ps.name } },
        update: { score: ps.score },
        create: { assessmentId, scope: ps.name, score: ps.score },
      })
    }

    // Mark assessment as scored
    await prisma.assessment.update({
      where: { id: assessmentId },
      data:  { status: 'SCORED', submittedAt: new Date() },
    })

    res.json({ overallScore, pillarScores })
  } catch (err) { next(err) }
})

// ── GET /api/assessments/:id/results ─────────────────────────────────────────
// Get full results — scores, radar data, strengths, gaps, recommendations
router.get('/:id/results', async (req, res, next) => {
  try {
    const assessmentId = req.params.id

    const assessment = await prisma.assessment.findUnique({
      where:   { id: assessmentId },
      include: { company: true, responses: true, scores: true },
    })
    if (!assessment) return res.status(404).json({ message: 'Assessment not found' })

    const pillars = await getPillars()

    const { overallScore, pillarScores, strengths, gaps } = calculateScores(
      assessment.responses,
      pillars
    )

    const readiness       = getReadinessBand(overallScore)
    const recommendations = await getRecommendations(pillarScores, prisma)

    // Attach recommendation to each gap (match by pillar name)
    const gapsWithRec = gaps.map(g => ({
      ...g,
      recommendation: recommendations.find(r => r.pillar === g.pillarName)?.recommendation ?? null,
    }))

    res.json({
      company:         assessment.company,
      overallScore,
      readiness,
      pillars:         pillarScores,
      strengths,
      gaps:            gapsWithRec,
      recommendations,
      submittedAt:     assessment.submittedAt,
    })
  } catch (err) { next(err) }
})

// ── GET /api/assessments/:id/report ──────────────────────────────────────────
// Generate and return PDF report as binary stream
router.get('/:id/report', async (req, res, next) => {
  try {
    const assessmentId = req.params.id

    const assessment = await prisma.assessment.findUnique({
      where:   { id: assessmentId },
      include: { company: true, responses: true },
    })
    if (!assessment) return res.status(404).json({ message: 'Assessment not found' })

    const pillars = await getPillars()
    const { overallScore, pillarScores, strengths, gaps } = calculateScores(
      assessment.responses,
      pillars
    )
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
      aiRecommendations:  assessment.aiRecommendations ?? null,
    })

    const filename = `ERA_Report_${assessment.company.name.replace(/\s+/g, '_')}.pdf`
    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
    res.send(pdfBuffer)
  } catch (err) { next(err) }
})

module.exports = router
