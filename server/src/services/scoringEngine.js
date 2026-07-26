// ─────────────────────────────────────────────────────────────────────────────
// Scoring Engine
// Matches the original Excel formula exactly:
//   normalize(score) = (score - 1) / 4 × 100   →  1→0, 2→25, 3→50, 4→75, 5→100
//   pillar_score     = average of normalized question scores
//   overall_score    = average of all pillar scores
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Calculate all scores from responses and pillar configuration.
 * @param {Array} responses - [{ questionId, score }] from the database
 * @param {Array} pillars   - full pillar→section→question tree from Prisma
 * @returns {{ overallScore, pillarScores, strengths, gaps }}
 */
function calculateScores(responses, pillars) {
  // Build a quick lookup: questionId → score
  const responseMap = {}
  for (const r of responses) {
    responseMap[r.questionId] = r.score
  }

  const pillarScores = []

  for (const pillar of pillars) {
    // Flatten all questions across all sections in this pillar
    const allQuestions = pillar.sections.flatMap(s => s.questions)
    const answered     = allQuestions.filter(q => responseMap[q.id] != null)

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

    // Normalize each answered question to 0–100 then average
    const totalNormalized = answered.reduce((sum, q) => {
      const raw = responseMap[q.id]            // 1–5
      const normalized = ((raw - 1) / 4) * 100 // 0–100
      return sum + normalized
    }, 0)

    const pillarScore = totalNormalized / answered.length

    pillarScores.push({
      id:               pillar.id,
      name:             pillar.name,
      score:            pillarScore,
      questionsAnswered: answered.length,
      questionsTotal:   allQuestions.length,
    })
  }

  // Overall = average of all pillar scores (only pillars that have answers)
  const scoredPillars = pillarScores.filter(p => p.questionsAnswered > 0)
  const overallScore  = scoredPillars.length > 0
    ? scoredPillars.reduce((sum, p) => sum + p.score, 0) / scoredPillars.length
    : 0

  // Build flat list of all answered questions for strengths/gaps analysis
  const allAnswered = pillars.flatMap(pillar =>
    pillar.sections.flatMap(section =>
      section.questions
        .filter(q => responseMap[q.id] != null)
        .map(q => ({
          questionId:    q.id,
          questionShort: q.questionText.length > 90
            ? q.questionText.substring(0, 90) + '…'
            : q.questionText,
          pillarName:    pillar.name,
          score:         responseMap[q.id],
        }))
    )
  )

  // Top 3 strengths = highest scored questions
  const strengths = [...allAnswered]
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)

  // Top 3 gaps = lowest scored questions
  const gaps = [...allAnswered]
    .sort((a, b) => a.score - b.score)
    .slice(0, 3)

  return { overallScore, pillarScores, strengths, gaps }
}

/**
 * Determine readiness band from overall score.
 * @param {number} score - 0 to 100
 * @returns {{ label, color }}
 */
function getReadinessBand(score) {
  if (score >= 70) return { label: 'Export Ready', color: 'green' }
  if (score >= 40) return { label: 'Developing',   color: 'yellow' }
  return              { label: 'Not Ready',     color: 'red' }
}

/**
 * Match pillar scores against recommendation rules and return triggered recommendations.
 * @param {Array}  pillarScores - [{ name, score }]
 * @param {Object} prisma       - Prisma client instance
 * @returns {Array} [{ pillar, recommendation, priority }]
 */
async function getRecommendations(pillarScores, prisma) {
  const rules = await prisma.recommendationRule.findMany({
    orderBy: { priority: 'asc' },
  })

  const triggered = []

  for (const rule of rules) {
    const pillar = pillarScores.find(p => p.name === rule.triggerScope)
    if (!pillar) continue

    const [operator, threshold] = rule.triggerCondition.split(':')
    const thresholdNum = parseFloat(threshold)

    let fires = false
    if (operator === 'lt'  && pillar.score <  thresholdNum) fires = true
    if (operator === 'lte' && pillar.score <= thresholdNum) fires = true
    if (operator === 'gte' && pillar.score >= thresholdNum) fires = true
    if (operator === 'gt'  && pillar.score >  thresholdNum) fires = true

    if (fires) {
      triggered.push({
        pillar:         rule.triggerScope,
        recommendation: rule.recommendation,
        priority:       rule.priority,
      })
    }
  }

  return triggered
}

module.exports = { calculateScores, getReadinessBand, getRecommendations }
