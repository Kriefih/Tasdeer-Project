const express = require('express')
const bcrypt  = require('bcryptjs')
const prisma  = require('../prisma/client')
const { authenticate, requireRole } = require('../middleware/auth')

const router = express.Router()

router.use(authenticate)

// GET /api/users  — admin only
router.get('/', requireRole('ADMIN'), async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select:  { id: true, name: true, email: true, role: true, createdAt: true },
    })
    res.json(users)
  } catch (err) { next(err) }
})

// POST /api/users  — admin only
router.post('/', requireRole('ADMIN'), async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body
    if (!name || !email || !password || !role)
      return res.status(400).json({ message: 'All fields are required' })

    const exists = await prisma.user.findUnique({ where: { email } })
    if (exists) return res.status(409).json({ message: 'Email already in use' })

    const hashed = await bcrypt.hash(password, 10)
    const user   = await prisma.user.create({
      data:   { name, email, password: hashed, role },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    })
    res.status(201).json(user)
  } catch (err) { next(err) }
})

module.exports = router
