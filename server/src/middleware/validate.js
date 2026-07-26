const { z } = require('zod')

// ── Validation schemas ────────────────────────────────────────────

const loginSchema = z.object({
  email:    z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

const companySchema = z.object({
  name:         z.string().min(2, 'Company name is required'),
  sector:       z.string().min(1, 'Sector is required'),
  governorate:  z.string().min(1, 'Governorate is required'),
  contactName:  z.string().min(2, 'Contact name is required'),
  phone:        z.string().optional(),
  email:        z.string().email().optional().or(z.literal('')),
  website:      z.string().url().optional().or(z.literal('')),
  contactTitle: z.string().optional(),
})

const responsesSchema = z.object({
  responses: z.array(z.object({
    questionId: z.string(),
    score:      z.number().int().min(1).max(5),
    notes:      z.string().optional(),
  })).min(1, 'At least one response is required'),
})

// ── Middleware factory ────────────────────────────────────────────
function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body)
    if (!result.success) {
      const errors = result.error.errors.map(e => ({
        field:   e.path.join('.'),
        message: e.message,
      }))
      return res.status(400).json({ message: 'Validation failed', errors })
    }
    req.body = result.data  // use the parsed/cleaned data
    next()
  }
}

module.exports = { validate, loginSchema, companySchema, responsesSchema }
