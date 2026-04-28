require('dotenv').config()
const express = require('express')
const cors    = require('cors')

const authRoutes        = require('./routes/auth')
const companiesRoutes   = require('./routes/companies')
const assessmentsRoutes = require('./routes/assessments')
const questionsRoutes   = require('./routes/questions')
const dashboardRoutes   = require('./routes/dashboard')
const usersRoutes       = require('./routes/users')
const aiRoutes          = require('./routes/ai')          // ← NEW
const { errorHandler }  = require('./middleware/errorHandler')

const app  = express()
const PORT = process.env.PORT || 5000

app.use(cors({ origin: 'http://localhost:3000', credentials: true }))
app.use(express.json())

app.use('/api/auth',        authRoutes)
app.use('/api/companies',   companiesRoutes)
app.use('/api/assessments', assessmentsRoutes)
app.use('/api/questions',   questionsRoutes)
app.use('/api/dashboard',   dashboardRoutes)
app.use('/api/users',       usersRoutes)
app.use('/api/ai',          aiRoutes)                     // ← NEW

app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date() }))

app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`)
}).on('error', (err) => {
  console.error('Server error:', err.message)
})
