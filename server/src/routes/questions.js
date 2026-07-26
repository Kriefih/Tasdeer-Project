const express = require('express')
const prisma  = require('../prisma/client')
const { authenticate } = require('../middleware/auth')

const router = express.Router()

router.use(authenticate)

// GET /api/questions/pillars
router.get('/pillars', async (req, res, next) => {
  try {
    const pillars = await prisma.pillar.findMany({
      orderBy: { order: 'asc' },
      include: {
        sections: {
          orderBy: { order: 'asc' },
          include: {
            questions: {
              orderBy: { order: 'asc' },
            }
          }
        }
      }
    })
    console.log('Pillars found:', pillars.length)
    pillars.forEach(p => {
      const qCount = p.sections.reduce((s, sec) => s + sec.questions.length, 0)
      console.log(`  ${p.name}: ${qCount} questions`)
    })
    res.json(pillars)
  } catch (err) { next(err) }
})

// GET /api/questions/sector/:sector
router.get('/sector/:sector', async (req, res, next) => {
  try {
    const questions = await prisma.question.findMany({
      where:   { sector: req.params.sector },
      orderBy: { order: 'asc' },
      include: { section: { include: { pillar: true } } }
    })
    res.json(questions)
  } catch (err) { next(err) }
})

module.exports = router