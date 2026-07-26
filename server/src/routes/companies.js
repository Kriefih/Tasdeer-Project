const express = require('express')
const prisma  = require('../prisma/client')
const { authenticate }            = require('../middleware/auth')
const { validate, companySchema } = require('../middleware/validate')

const router = express.Router()
router.use(authenticate)

// GET /api/companies
router.get('/', async (req, res, next) => {
  try {
    const companies = await prisma.company.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        assessments: {
          where:   { status: 'SCORED' },
          orderBy: { submittedAt: 'desc' },
          take: 1,
          include: { scores: { where: { scope: 'overall' } } }
        }
      }
    })

    const result = companies.map(c => ({
      ...c,
      // Latest score (0-100) for the badge
      latestScore: c.assessments[0]?.scores[0]?.score ?? null,
      // Latest assessment ID — used to build the "View Results" link
      latestAssessmentId: c.assessments[0]?.id ?? null,
      assessments: undefined,
    }))

    res.json(result)
  } catch (err) { next(err) }
})

// GET /api/companies/:id
router.get('/:id', async (req, res, next) => {
  try {
    const company = await prisma.company.findUnique({ where: { id: req.params.id } })
    if (!company) return res.status(404).json({ message: 'Company not found' })
    res.json(company)
  } catch (err) { next(err) }
})

// POST /api/companies
router.post('/', validate(companySchema), async (req, res, next) => {
  try {
    const { name, sector, governorate, phone, email, website, contactName, contactTitle } = req.body
    const company = await prisma.company.create({
      data: { name, sector, governorate, phone, email, website, contactName, contactTitle }
    })
    res.status(201).json(company)
  } catch (err) { next(err) }
})

// PUT /api/companies/:id
router.put('/:id', async (req, res, next) => {
  try {
    const company = await prisma.company.update({
      where: { id: req.params.id },
      data:  req.body,
    })
    res.json(company)
  } catch (err) { next(err) }
})

// DELETE /api/companies/:id
router.delete('/:id', async (req, res, next) => {
  try {
    await prisma.company.delete({ where: { id: req.params.id } })
    res.json({ message: 'Deleted' })
  } catch (err) { next(err) }
})

module.exports = router
