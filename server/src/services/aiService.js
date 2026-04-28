// server/src/services/aiService.js
// AI integration using OpenRouter API
// OpenRouter works globally including Jordan, no regional restrictions

const axios = require('axios')

/**
 * Fetch the text content of a URL
 */
async function fetchUrlContent(url) {
  try {
    const response = await axios.get(url, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; ERA-Tool/1.0)',
        'Accept':     'text/html,application/xhtml+xml',
      },
    })

    const html = response.data.toString()
    const text = html
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi,  '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()

    // Limit to 3000 chars per URL to stay within token limits
    return text.substring(0, 3000)
  } catch (err) {
    console.error(`Failed to fetch URL ${url}:`, err.message)
    return `[Could not fetch content from ${url}: ${err.message}]`
  }
}

/**
 * Generate AI recommendations based on assessment gaps and reference URLs
 * @param {Object} params
 * @param {string} params.companyName
 * @param {string} params.sector
 * @param {Array}  params.gaps  - [{ questionShort, pillarName, score }]
 * @param {Array}  params.urls  - reference URLs from the expert
 * @returns {string} AI generated recommendations
 */
async function generateRecommendations({ companyName, sector, gaps, urls }) {

  // Fetch content from all provided URLs
  console.log(`🤖 Fetching content from ${urls.length} URL(s)...`)
  const urlContents = await Promise.all(
    urls.map(async (url, i) => {
      const content = await fetchUrlContent(url)
      return `--- SOURCE ${i + 1}: ${url} ---\n${content}`
    })
  )

  // Format the gaps
  const gapsText = gaps
    .map((g, i) => `Gap ${i + 1}: "${g.questionShort}" (${g.pillarName}) — Score: ${g.score}/5`)
    .join('\n')

  // Build the prompt
  const prompt = `You are a senior export readiness consultant specializing in helping Jordanian SMEs enter international markets.

COMPANY INFORMATION:
- Company Name: ${companyName}
- Industry Sector: ${sector}

PRIORITY GAPS IDENTIFIED IN THE ASSESSMENT:
${gapsText}

REFERENCE SOURCES PROVIDED BY THE EXPERT:
${urlContents.join('\n\n')}

YOUR TASK:
Based ONLY on the content of the reference sources above, generate 3 to 5 specific, practical recommendations to help this company address its priority gaps.

Rules:
1. Only use information from the provided sources — do not use your general knowledge
2. Each recommendation must state which source it is based on
3. Each recommendation must be linked to one of the identified gaps
4. Keep each recommendation concise (2-4 sentences)
5. If sources do not contain relevant info for a gap, say so clearly

FORMAT:

**Recommendation 1 — [Gap it addresses]**
[Recommendation text. Source: URL X]

**Recommendation 2 — [Gap it addresses]**
[Recommendation text. Source: URL X]

**Summary**
[One short paragraph summarizing the overall advice]`

  // Call OpenRouter API
  console.log('🤖 Calling OpenRouter API...')

  const response = await axios.post(
    'https://openrouter.ai/api/v1/chat/completions',
    {
      model:       'openrouter/free',
      messages:    [{ role: 'user', content: prompt }],
      max_tokens:  1500,
      temperature: 0.7,
    },
    {
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type':  'application/json',
        'HTTP-Referer':  'http://localhost:3000',
        'X-Title':       'Export Readiness Assessment Tool',
      },
      timeout: 60000,
    }
  )

  const text = response.data.choices[0]?.message?.content
  if (!text) throw new Error('No response received from AI model')

  console.log('✅ AI response received')
  return text
}

module.exports = { generateRecommendations }
