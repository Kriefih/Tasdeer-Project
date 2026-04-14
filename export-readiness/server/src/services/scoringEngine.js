// ─────────────────────────────────────────────────────────────────
// Scoring Engine
// Matches the Excel formula exactly:
//   pillar_score = average of question scores, normalized to 0-100
//   overall_score = average of all 4 pillar scores
// ─────────────────────────────────────────────────────────────────

/**
 * Calculate all scores from an array of responses
 * @param {Array}  responses  - [{ questionId, score, question: { section: { pillar } } }]
 * @param {Array}  pillars    - full pillar/section/question config from DB
 * @returns {Object} { overallScore, pillarScores, strengths, gaps }
 */
function calculateScores(responses, pillars) {
  const responseMap = {}
  for (const r of responses) {
    responseMap[r.questionId] = r.score
  }

  const pillarScores = []

  for (const pillar of pillars) {
    const allQuestions = pillar.sections.flatMap(s => s.questions)
    const answered = allQuestions.filter(q => responseMap[q.id] != null)

    if (answered.length === 0) {
      pillarScores.push({
        id:               pillar.id,
        name:             pillar.name,
        score:            0,
        questionsAnswered: 0,
        questionsTotal:   allQuestions.length,
      })
      continue
    }

    // Each question is scored 1-5, normalize to 0-100
    const totalPoints    = answered.reduce((sum, q) => sum + (responseMap[q.id] - 1), 0)
    const maxPoints      = answered.length * 4  // max is 5-1=4 per question
    const normalizedScore = (totalPoints / maxPoints) * 100

    pillarScores.push({
      id:               pillar.id,
      name:             pillar.name,
      score:            normalizedScore,
      questionsAnswered: answered.length,
      questionsTotal:   allQuestions.length,
    })
  }

  // Overall = weighted average of pillar scores
  const overallScore = pillarScores.length > 0
    ? pillarScores.reduce((sum, p) => sum + p.score, 0) / pillarScores.length
    : 0

  // Build flat list of answered questions for strengths/gaps
  const allAnsweredQuestions = pillars.flatMap(pillar =>
    pillar.sections.flatMap(section =>
      section.questions
        .filter(q => responseMap[q.id] != null)
        .map(q => ({
          questionId:    q.id,
          questionShort: q.questionText.length > 80
            ? q.questionText.substring(0, 80) + '…'
            : q.questionText,
          pillarName:   pillar.name,
          score:        responseMap[q.id],
        }))
    )
  )

  // Top 3 strengths (highest scores)
  const strengths = [...allAnsweredQuestions]
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)

  // Top 3 gaps (lowest scores)
  const gaps = [...allAnsweredQuestions]
    .sort((a, b) => a.score - b.score)
    .slice(0, 3)

  return { overallScore, pillarScores, strengths, gaps }
}

/**
 * Determine readiness band from score
 */
function getReadinessBand(score) {
  if (score >= 70) return { label: 'Export Ready',  color: 'green' }
  if (score >= 40) return { label: 'Developing',    color: 'yellow' }
  return              { label: 'Not Ready',      color: 'red' }
}

/**
 * Get recommendations based on pillar scores
 */
async function getRecommendations(pillarScores, prisma) {
  const rules = await prisma.recommendationRule.findMany({
    orderBy: { priority: 'asc' }
  })

  const recommendations = []
  for (const rule of rules) {
    const pillar = pillarScores.find(p => p.name === rule.triggerScope)
    if (!pillar) continue

    const [operator, threshold] = rule.triggerCondition.split(':')
    const thresholdNum = parseFloat(threshold)

    let triggered = false
    if (operator === 'lt' && pillar.score < thresholdNum) triggered = true
    if (operator === 'gte' && pillar.score >= thresholdNum) triggered = true

    if (triggered) {
      recommendations.push({
        pillar:         rule.triggerScope,
        recommendation: rule.recommendation,
        priority:       rule.priority,
      })
    }
  }

  return recommendations
}

module.exports = { calculateScores, getReadinessBand, getRecommendations }
