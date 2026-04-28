// server/src/services/reportGenerator.js
// Generates PDF report using Puppeteer
// Radar chart is drawn as pure SVG — no external libraries needed

const puppeteer = require('puppeteer')

/**
 * Build SVG radar chart from pillar scores
 * @param {Array} pillars - [{ name, score }]
 * @returns {string} SVG markup
 */
function buildRadarChart(pillars) {
  const SIZE    = 280        // SVG canvas size
  const CX      = SIZE / 2   // center X
  const CY      = SIZE / 2   // center Y
  const RADIUS  = 100        // outer ring radius
  const LEVELS  = 4          // concentric grid rings
  const COLORS  = ['#3d55f5','#0ea5e9','#16a34a','#d97706','#8b5cf6']

  const count = pillars.length
  if (count === 0) return ''

  // Calculate angle for each pillar (start from top, go clockwise)
  function angleFor(i) {
    return (Math.PI * 2 * i) / count - Math.PI / 2
  }

  // Convert polar to cartesian
  function polar(angle, r) {
    return {
      x: CX + r * Math.cos(angle),
      y: CY + r * Math.sin(angle),
    }
  }

  // ── Grid rings ────────────────────────────────────────────────
  let gridLines = ''
  for (let level = 1; level <= LEVELS; level++) {
    const r = (RADIUS / LEVELS) * level
    const points = Array.from({ length: count }, (_, i) => {
      const p = polar(angleFor(i), r)
      return `${p.x},${p.y}`
    }).join(' ')
    gridLines += `<polygon points="${points}" fill="none" stroke="#e2e8f0" stroke-width="1"/>\n`
  }

  // ── Axis lines from center to each pillar ─────────────────────
  let axisLines = ''
  for (let i = 0; i < count; i++) {
    const outer = polar(angleFor(i), RADIUS)
    axisLines += `<line x1="${CX}" y1="${CY}" x2="${outer.x}" y2="${outer.y}" stroke="#e2e8f0" stroke-width="1"/>\n`
  }

  // ── Score polygon ─────────────────────────────────────────────
  const scorePoints = pillars.map((p, i) => {
    const r   = (Math.min(p.score, 100) / 100) * RADIUS
    const pos = polar(angleFor(i), r)
    return `${pos.x},${pos.y}`
  }).join(' ')

  const scorePolygon = `
    <polygon points="${scorePoints}"
      fill="#3d55f5" fill-opacity="0.15"
      stroke="#3d55f5" stroke-width="2.5"
      stroke-linejoin="round"/>
  `

  // ── Dots at each score point ──────────────────────────────────
  let dots = ''
  pillars.forEach((p, i) => {
    const r   = (Math.min(p.score, 100) / 100) * RADIUS
    const pos = polar(angleFor(i), r)
    dots += `<circle cx="${pos.x}" cy="${pos.y}" r="4" fill="#3d55f5" stroke="white" stroke-width="1.5"/>\n`
  })

  // ── Labels ────────────────────────────────────────────────────
  let labels = ''
  pillars.forEach((p, i) => {
    const angle     = angleFor(i)
    const labelR    = RADIUS + 22
    const pos       = polar(angle, labelR)
    const shortName = p.name
      .replace(' Performance', '')
      .replace(' & Organizational', ' & Org')
      .replace('Digital Transformation & E-Commerce Readiness', 'Digital')

    // Score label near the dot
    const scoreR   = (Math.min(p.score, 100) / 100) * RADIUS
    const scorePos = polar(angle, scoreR + 12)

    // Text anchor based on position
    let anchor = 'middle'
    const cosA = Math.cos(angle)
    if (cosA > 0.3)  anchor = 'start'
    if (cosA < -0.3) anchor = 'end'

    labels += `
      <text x="${pos.x}" y="${pos.y + 4}"
        text-anchor="${anchor}"
        font-size="9.5" font-family="'Segoe UI', Arial, sans-serif"
        font-weight="600" fill="#475569">${shortName}</text>
      <text x="${scorePos.x}" y="${scorePos.y + 3}"
        text-anchor="middle"
        font-size="8" font-family="'Segoe UI', Arial, sans-serif"
        font-weight="700" fill="#3d55f5">${Math.round(p.score)}%</text>
    `
  })

  // ── Grid level labels (25, 50, 75, 100) ──────────────────────
  let levelLabels = ''
  for (let level = 1; level <= LEVELS; level++) {
    const r     = (RADIUS / LEVELS) * level
    const value = (100 / LEVELS) * level
    levelLabels += `
      <text x="${CX + 4}" y="${CY - r + 3}"
        font-size="7" fill="#94a3b8"
        font-family="'Segoe UI', Arial, sans-serif">${value}%</text>
    `
  }

  return `
    <svg width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}"
      xmlns="http://www.w3.org/2000/svg">
      ${gridLines}
      ${axisLines}
      ${scorePolygon}
      ${dots}
      ${levelLabels}
      ${labels}
    </svg>
  `
}

/**
 * Build the full report HTML
 */
function buildReportHTML(data) {
  const {
    company, overallScore, readiness, pillars,
    strengths, gaps, recommendations,
    aiRecommendations, submittedAt
  } = data

  const score = Math.round(overallScore)
  const date  = new Date(submittedAt).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric'
  })

  const bandColor = readiness.color === 'green'  ? '#16a34a'
                  : readiness.color === 'yellow' ? '#d97706'
                  : '#dc2626'
  const bandBg    = readiness.color === 'green'  ? '#f0fdf4'
                  : readiness.color === 'yellow' ? '#fffbeb'
                  : '#fef2f2'

  // Pillar score rows
  const pillarRows = pillars.map(p => {
    const pct   = Math.round(p.score)
    const color = pct >= 70 ? '#16a34a' : pct >= 40 ? '#d97706' : '#dc2626'
    return `
      <tr>
        <td style="padding:9px 0; font-weight:600; color:#1e293b; font-size:12px;">
          ${p.name}
        </td>
        <td style="padding:9px 0; width:180px;">
          <div style="background:#f1f5f9; border-radius:4px; height:8px; overflow:hidden;">
            <div style="background:${color}; width:${pct}%; height:100%; border-radius:4px;"></div>
          </div>
        </td>
        <td style="padding:9px 0; text-align:right; font-weight:700; color:${color}; font-size:13px; width:50px;">
          ${pct}%
        </td>
        <td style="padding:9px 0; text-align:right; font-size:11px; color:#94a3b8; width:80px;">
          ${p.questionsAnswered} answered
        </td>
      </tr>
    `
  }).join('')

  // Strength items
  const strengthItems = (strengths || []).map((s, i) => `
    <div style="display:flex; gap:10px; padding:10px 12px; background:#f0fdf4;
      border-radius:8px; margin-bottom:8px; align-items:flex-start;">
      <div style="background:#16a34a; color:white; border-radius:50%;
        width:22px; height:22px; display:flex; align-items:center;
        justify-content:center; font-size:11px; font-weight:700; flex-shrink:0;">
        ${i + 1}
      </div>
      <div>
        <p style="margin:0; font-size:12px; font-weight:600; color:#1e293b;">
          ${s.questionShort}
        </p>
        <p style="margin:0; font-size:11px; color:#64748b; margin-top:2px;">
          ${s.pillarName} · Score: ${s.score}/5
        </p>
      </div>
    </div>
  `).join('')

  // Gap items
  const gapItems = (gaps || []).map((g, i) => `
    <div style="display:flex; gap:10px; padding:10px 12px; background:#fef2f2;
      border-radius:8px; margin-bottom:8px; align-items:flex-start;">
      <div style="background:#dc2626; color:white; border-radius:50%;
        width:22px; height:22px; display:flex; align-items:center;
        justify-content:center; font-size:11px; font-weight:700; flex-shrink:0;">
        ${i + 1}
      </div>
      <div>
        <p style="margin:0; font-size:12px; font-weight:600; color:#1e293b;">
          ${g.questionShort}
        </p>
        <p style="margin:0; font-size:11px; color:#64748b; margin-top:2px;">
          ${g.pillarName} · Score: ${g.score}/5
        </p>
        ${g.recommendation ? `
          <p style="margin:4px 0 0; font-size:11px; color:#3d55f5; font-weight:500;">
            → ${g.recommendation}
          </p>` : ''}
      </div>
    </div>
  `).join('')

  // Recommendation items
  const recItems = (recommendations || []).map((r, i) => `
    <div style="padding:10px 14px; border-left:3px solid #3d55f5;
      background:#f0f4ff; border-radius:0 8px 8px 0; margin-bottom:8px;">
      <p style="margin:0; font-size:10px; font-weight:700; color:#3d55f5;
        text-transform:uppercase; letter-spacing:0.5px;">${r.pillar}</p>
      <p style="margin:4px 0 0; font-size:12px; color:#1e293b;">${r.recommendation}</p>
    </div>
  `).join('')

  // AI recommendations section
  const aiSection = aiRecommendations ? `
    <div style="margin-bottom:28px; page-break-before:auto;">
      <h2 style="font-size:15px; font-weight:700; color:#7c3aed; margin-bottom:6px;">
        ✦ AI-Powered Recommendations
      </h2>
      <p style="font-size:11px; color:#64748b; margin-bottom:12px;">
        Generated by AI based on reference sources provided by the expert.
      </p>
      <div style="background:#faf5ff; border:1px solid #e9d5ff;
        border-radius:10px; padding:16px;">
        ${aiRecommendations
          .split('\n')
          .map(line => {
            if (!line.trim()) return '<br/>'
            const cleaned = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            if (line.startsWith('**') || (line.trim().startsWith('**') && line.includes('**'))) {
              return `<p style="font-weight:700; color:#1e293b; font-size:12px;
                margin:12px 0 4px 0;">${cleaned}</p>`
            }
            return `<p style="font-size:12px; color:#1e293b; line-height:1.7;
              margin:3px 0;">${cleaned}</p>`
          })
          .join('')
        }
      </div>
    </div>
  ` : ''

  // Build radar SVG
  const radarSVG = buildRadarChart(pillars)

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Segoe UI', Arial, sans-serif;
      color: #1e293b;
      font-size: 13px;
      line-height: 1.5;
    }
    h1 { font-size: 22px; font-weight: 800; }
    h2 { font-size: 15px; font-weight: 700; margin-bottom: 12px; color: #0f172a; }
    .section { margin-bottom: 28px; }
    table { width: 100%; border-collapse: collapse; }
    .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .page-break { page-break-before: always; }
  </style>
</head>
<body>

  <!-- ── Header ── -->
  <div style="background:linear-gradient(135deg,#2b3eea,#0f172a); color:white;
    padding:28px 32px; border-radius:12px; margin-bottom:24px;">
    <div style="display:flex; justify-content:space-between; align-items:flex-start;">
      <div>
        <p style="font-size:10px; opacity:0.6; text-transform:uppercase;
          letter-spacing:1px; margin-bottom:6px;">
          Export Readiness Assessment Report
        </p>
        <h1 style="color:white; margin-bottom:4px;">${company.name}</h1>
        <p style="opacity:0.75; font-size:13px;">${company.sector} · ${company.governorate}</p>
        <p style="opacity:0.55; font-size:11px; margin-top:4px;">
          Assessed on ${date}
          ${company.contactName ? ` · Contact: ${company.contactName}` : ''}
          ${company.contactTitle ? ` (${company.contactTitle})` : ''}
        </p>
      </div>
      <div style="text-align:center; background:rgba(255,255,255,0.15);
        border-radius:12px; padding:16px 22px;">
        <p style="font-size:44px; font-weight:800; color:white; line-height:1;">${score}</p>
        <p style="font-size:11px; opacity:0.65; text-transform:uppercase; margin-top:2px;">
          Overall Score
        </p>
      </div>
    </div>
  </div>

  <!-- ── Readiness Band ── -->
  <div style="background:${bandBg}; border:1px solid ${bandColor}33;
    border-radius:10px; padding:14px 18px; margin-bottom:24px;
    display:flex; align-items:center; gap:12px;">
    <div style="width:14px; height:14px; border-radius:50%;
      background:${bandColor}; flex-shrink:0;"></div>
    <div>
      <p style="font-weight:700; color:${bandColor}; font-size:15px;">${readiness.label}</p>
      <p style="color:#475569; font-size:12px; margin-top:2px;">
        ${readiness.label === 'Export Ready'
          ? 'This company demonstrates strong export readiness across key dimensions.'
          : readiness.label === 'Developing'
          ? 'This company shows potential but needs targeted improvements before exporting.'
          : 'This company requires significant preparation before pursuing export markets.'}
      </p>
    </div>
  </div>

  <!-- ── Radar Chart + Pillar Scores side by side ── -->
  <div class="section">
    <div style="display:grid; grid-template-columns:300px 1fr; gap:24px; align-items:start;">

      <!-- Radar Chart -->
      <div>
        <h2>Performance Radar</h2>
        <div style="display:flex; justify-content:center; align-items:center;
          background:#f8fafc; border-radius:12px; padding:10px; border:1px solid #e2e8f0;">
          ${radarSVG}
        </div>
      </div>

      <!-- Pillar Scores -->
      <div>
        <h2>Pillar Breakdown</h2>
        <table>${pillarRows}</table>
      </div>
    </div>
  </div>

  <!-- ── Strengths & Gaps ── -->
  <div class="section two-col">
    <div>
      <h2 style="color:#16a34a;">✓ Top Strengths</h2>
      ${strengthItems || '<p style="color:#64748b;font-size:12px;">No data available</p>'}
    </div>
    <div>
      <h2 style="color:#dc2626;">⚠ Priority Gaps</h2>
      ${gapItems || '<p style="color:#64748b;font-size:12px;">No gaps identified</p>'}
    </div>
  </div>

  <!-- ── Action Plan ── -->
  ${recItems ? `
  <div class="section">
    <h2>Recommended Action Plan</h2>
    ${recItems}
  </div>` : ''}

  <!-- ── AI Recommendations ── -->
  ${aiSection}

  <!-- ── Footer ── -->
  <div style="border-top:1px solid #e2e8f0; padding-top:14px; margin-top:8px;
    display:flex; justify-content:space-between; color:#94a3b8; font-size:11px;">
    <span>Export Readiness Assessment Tool · Jordan Exports</span>
    <span>Generated ${date}</span>
  </div>

</body>
</html>`
}

/**
 * Generate PDF from assessment data
 * @param {Object} data
 * @returns {Buffer} PDF binary
 */
async function generateReport(data) {
  const html = buildReportHTML(data)

  const browser = await puppeteer.launch({
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  })
  const page = await browser.newPage()
  await page.setContent(html, { waitUntil: 'networkidle0' })

  const pdfBuffer = await page.pdf({
    format:          'A4',
    margin:          { top: '18mm', bottom: '18mm', left: '18mm', right: '18mm' },
    printBackground: true,
  })

  await browser.close()
  return pdfBuffer
}

module.exports = { generateReport }