const prisma = require('../prisma/client');
const axios = require('axios');

/**
 * Builds a compact "report" of this assessment's findings — pulled straight
 * from the DB, no user-provided URLs needed.
 */
function buildReportText(assessment) {
  const overall = assessment.scores.find((s) => s.scope === 'overall')?.score ?? 0;
  const band = overall >= 70 ? 'Export Ready' : overall >= 40 ? 'Developing' : 'Not Ready';

  const pillarLines = assessment.scores
    .filter((s) => s.scope !== 'overall')
    .map((s) => `- ${s.scope}: ${Math.round(s.score)}/100`)
    .join('\n');

  // All findings below the "Developing" threshold, worst first — capped at 8
  // so the model has enough to do deep analysis on without truncating output.
  const findings = [...assessment.responses]
    .sort((a, b) => a.score - b.score)
    .filter((r) => r.score <= 3)
    .slice(0, 8)
    .map((r, i) => {
      const pillar = r.question.section.pillar.name;
      const section = r.question.section.name;
      const note = r.notes ? ` Expert note: ${r.notes}.` : '';
      return `${i + 1}. [${pillar} > ${section}] "${r.question.questionText}" — scored ${r.score}/5.${note}`;
    })
    .join('\n');

  const strengths = [...assessment.responses]
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((r) => `- [${r.question.section.pillar.name}] "${r.question.questionText}" — scored ${r.score}/5`)
    .join('\n');

  return `COMPANY: ${assessment.company.name}
SECTOR: ${assessment.company.sector}
GOVERNORATE: ${assessment.company.governorate}
BUSINESS TYPE: ${assessment.company.businessType || 'Not specified'}

OVERALL EXPORT READINESS SCORE: ${Math.round(overall)}/100 (${band})

PILLAR SCORES:
${pillarLines}

FINDINGS — PRIORITY GAPS IDENTIFIED BY THE ASSESSMENT:
${findings || 'No significant gaps below threshold — company scored well across all pillars.'}

STRENGTHS (context only, not findings to remediate):
${strengths}`;
}

function buildPrompt(assessment) {
  const report = buildReportText(assessment);

  return `You are a world-class senior international trade advisor, export readiness assessor, and SME internationalization consultant with decades of experience reviewing export readiness assessments, market-entry audits, and trade compliance findings for small and medium enterprises.

Your role is to provide an executive-level yet technically detailed analysis of the findings identified in the report below. Your analysis should be objective, evidence-based, and aligned with recognized international trade and export-readiness best practices (e.g. ITC, JEDCO, WTO trade facilitation guidance, sector certification standards). Do not merely restate the findings — expand on each one with deep practical insight, concrete recommendations, and clear business impact for a Jordanian SME.

For every finding, gap, risk, or weakness identified in the report, provide the following sections:

## 1. Overview
- Explain the issue in clear, professional language.
- Summarize why it matters for this company's export readiness.

## 2. Detailed Analysis
- Explain the underlying trade/business concepts involved.
- Describe why the gap likely exists for a company like this.
- Discuss how it affects the company's overall export readiness.

## 3. Impact Assessment
- Export/compliance impact
- Business impact
- Operational impact
- Buyer/market impact (how foreign buyers or partners would perceive this gap)

## 4. Risk Level
Assign one of:
- Critical
- High
- Medium
- Low
- Informational
Provide a clear justification.

## 5. Root Cause
Identify the most likely underlying cause or contributing factor (e.g. resource constraints, lack of awareness, absence of a system/certification, market unfamiliarity).

## 6. Recommendations
Provide practical, detailed, industry-standard recommendations for closing this gap.
Include:
- Best practices
- Alternative approaches where appropriate for an SME's size/budget
- Long-term improvements
- Preventive measures

## 7. Implementation Guidance
Describe how the recommendation can realistically be implemented by a Jordanian SME.
Mention:
- Dependencies
- Required changes (process, staffing, systems, certification)
- Potential challenges
- Common mistakes to avoid
- Relevant Jordanian bodies or programmes where useful (e.g. JEDCO, Jordan Chamber of Industry, INTAJ, TASDEER, sector-specific certification bodies)

## 8. Priority
Assign a remediation priority:
- Immediate
- High
- Medium
- Low
Explain the reasoning.

## 9. Expected Outcome
Describe the improvement expected in export readiness (and, where relevant, the pillar/overall score) after implementing the recommendation.

## 10. Additional Considerations
Include any relevant observations, assumptions, limitations, or related improvements.

Formatting Requirements:
- Use Markdown.
- Use clear headings.
- Use bullet points where appropriate.
- Be concise but highly informative.
- Do not repeat information unnecessarily.
- Do not invent findings that are not supported by the report.
- If information is insufficient, clearly state any assumptions.
- Base recommendations on recognized industry best practices and modern export-readiness principles.

After analyzing all findings, provide:

# Executive Summary
A high-level overview suitable for the export consultant and company leadership.

# Critical Findings
Summarize the most important gaps requiring immediate attention.

# Remediation Roadmap
Provide a prioritized action plan, starting with the highest-impact improvements.

# Overall Assessment
Conclude with an overall evaluation of the company's export readiness, highlighting recurring patterns, strengths, weaknesses, and strategic recommendations for future improvement.

The report is provided below:
${report}`;
}

async function generateRecommendations(assessmentId) {
  const assessment = await prisma.assessment.findUnique({
    where: { id: assessmentId },
    include: {
      company: true,
      scores: true,
      responses: {
        include: { question: { include: { section: { include: { pillar: true } } } } },
      },
    },
  });

  if (!assessment) {
    const err = new Error('Assessment not found');
    err.status = 404;
    throw err;
  }

  const prompt = buildPrompt(assessment);

  const response = await axios.post(
    'https://openrouter.ai/api/v1/chat/completions',
    {
      model: 'openrouter/free',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 4000,
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
      },
    }
  );

  const text = response.data.choices[0].message.content;

  await prisma.assessment.update({
    where: { id: assessmentId },
    data: { aiRecommendations: text },
  });

  return text;
}

module.exports = { generateRecommendations };
