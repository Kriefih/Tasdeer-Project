const puppeteer = require('puppeteer')

/**
 * Generate a PDF report from assessment results
 * @param {Object} data - { company, overallScore, readiness, pillars, strengths, gaps, recommendations, submittedAt }
 * @returns {Buffer} PDF buffer
 */
async function generateReport(data) {
  const html = buildReportHTML(data)

  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] })
  const page    = await browser.newPage()
  await page.setContent(html, { waitUntil: 'networkidle0' })
  const pdfBuffer = await page.pdf({ format: 'A4', margin: { top: '20mm', bottom: '20mm', left: '20mm', right: '20mm' }, printBackground: true })
  await browser.close()

  return pdfBuffer
}

function buildReportHTML(data) {
  const { company, overallScore, readiness, pillars, strengths, gaps, recommendations, submittedAt } = data
  const score = Math.round(overallScore)
  const date  = new Date(submittedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

  const bandColor = readiness.color === 'green' ? '#16a34a' : readiness.color === 'yellow' ? '#d97706' : '#dc2626'
  const bandBg    = readiness.color === 'green' ? '#f0fdf4' : readiness.color === 'yellow' ? '#fffbeb' : '#fef2f2'

  const pillarRows = pillars.map(p => {
    const pct   = Math.round(p.score)
    const color = pct >= 70 ? '#16a34a' : pct >= 40 ? '#d97706' : '#dc2626'
    return `
      <tr>
        <td style="padding:10px 0; font-weight:600; color:#1e293b; font-size:13px;">${p.name}</td>
        <td style="padding:10px 0; width:200px;">
          <div style="background:#f1f5f9; border-radius:4px; height:8px; overflow:hidden;">
            <div style="background:${color}; width:${pct}%; height:100%; border-radius:4px;"></div>
          </div>
        </td>
        <td style="padding:10px 0; text-align:right; font-weight:700; color:${color}; font-size:14px;">${pct}%</td>
      </tr>
    `
  }).join('')

  const strengthItems = strengths.map((s, i) => `
    <div style="display:flex; gap:10px; padding:10px; background:#f0fdf4; border-radius:8px; margin-bottom:8px;">
      <span style="background:#16a34a; color:white; border-radius:50%; width:22px; height:22px; display:flex; align-items:center; justify-content:center; font-size:11px; font-weight:700; flex-shrink:0;">${i+1}</span>
      <div>
        <p style="margin:0; font-size:12px; font-weight:600; color:#1e293b;">${s.questionShort}</p>
        <p style="margin:0; font-size:11px; color:#64748b;">${s.pillarName} · Score: ${s.score}/5</p>
      </div>
    </div>
  `).join('')

  const gapItems = gaps.map((g, i) => `
    <div style="display:flex; gap:10px; padding:10px; background:#fef2f2; border-radius:8px; margin-bottom:8px;">
      <span style="background:#dc2626; color:white; border-radius:50%; width:22px; height:22px; display:flex; align-items:center; justify-content:center; font-size:11px; font-weight:700; flex-shrink:0;">${i+1}</span>
      <div>
        <p style="margin:0; font-size:12px; font-weight:600; color:#1e293b;">${g.questionShort}</p>
        <p style="margin:0; font-size:11px; color:#64748b;">${g.pillarName} · Score: ${g.score}/5</p>
        ${g.recommendation ? `<p style="margin:4px 0 0; font-size:11px; color:#2563eb; font-weight:500;">→ ${g.recommendation}</p>` : ''}
      </div>
    </div>
  `).join('')

  const recItems = recommendations.map(r => `
    <div style="padding:10px 12px; border-left:3px solid #3d55f5; background:#f0f4ff; border-radius:0 8px 8px 0; margin-bottom:8px;">
      <p style="margin:0; font-size:11px; font-weight:700; color:#3d55f5; text-transform:uppercase; letter-spacing:0.5px;">${r.pillar}</p>
      <p style="margin:4px 0 0; font-size:12px; color:#1e293b;">${r.recommendation}</p>
    </div>
  `).join('')

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #1e293b; font-size: 13px; line-height: 1.5; }
    h1 { font-size: 24px; font-weight: 800; }
    h2 { font-size: 16px; font-weight: 700; margin-bottom: 12px; color: #0f172a; }
    .section { margin-bottom: 28px; }
    table { width: 100%; border-collapse: collapse; }
  </style>
</head>
<body>

  <!-- Header -->
  <div style="background: linear-gradient(135deg, #2b3eea, #0f172a); color:white; padding:28px 32px; border-radius:12px; margin-bottom:24px;">
    <div style="display:flex; justify-content:space-between; align-items:flex-start;">
      <div>
        <p style="font-size:11px; opacity:0.7; text-transform:uppercase; letter-spacing:1px; margin-bottom:4px;">Export Readiness Assessment Report</p>
        <h1 style="color:white; margin-bottom:4px;">${company.name}</h1>
        <p style="opacity:0.8; font-size:13px;">${company.sector} · ${company.governorate}</p>
        <p style="opacity:0.6; font-size:12px; margin-top:4px;">Assessed on ${date} · Contact: ${company.contactName}</p>
      </div>
      <div style="text-align:center; background:rgba(255,255,255,0.15); border-radius:12px; padding:16px 20px;">
        <p style="font-size:42px; font-weight:800; color:white; line-height:1;">${score}</p>
        <p style="font-size:11px; opacity:0.7; text-transform:uppercase;">Overall Score</p>
      </div>
    </div>
  </div>

  <!-- Readiness band -->
  <div style="background:${bandBg}; border:1px solid ${bandColor}33; border-radius:10px; padding:14px 18px; margin-bottom:24px; display:flex; align-items:center; gap:10px;">
    <div style="width:12px; height:12px; border-radius:50%; background:${bandColor}; flex-shrink:0;"></div>
    <div>
      <p style="font-weight:700; color:${bandColor}; font-size:15px;">${readiness.label}</p>
      <p style="color:#475569; font-size:12px; margin-top:2px;">
        ${readiness.label === 'Export Ready' ? 'This company demonstrates strong export readiness across key dimensions.' :
          readiness.label === 'Developing'   ? 'This company shows potential but needs targeted improvements before exporting.' :
          'This company requires significant preparation before pursuing export markets.'}
      </p>
    </div>
  </div>

  <!-- Pillar scores -->
  <div class="section">
    <h2>Performance by Pillar</h2>
    <table>${pillarRows}</table>
  </div>

  <!-- Strengths & Gaps -->
  <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px;" class="section">
    <div>
      <h2 style="color:#16a34a;">✓ Top Strengths</h2>
      ${strengthItems || '<p style="color:#64748b;font-size:12px;">No data available</p>'}
    </div>
    <div>
      <h2 style="color:#dc2626;">⚠ Priority Gaps</h2>
      ${gapItems || '<p style="color:#64748b;font-size:12px;">No gaps identified</p>'}
    </div>
  </div>

  <!-- Recommendations -->
  ${recItems ? `
  <div class="section">
    <h2>Recommended Action Plan</h2>
    ${recItems}
  </div>` : ''}

  <!-- Footer -->
  <div style="border-top:1px solid #e2e8f0; padding-top:16px; margin-top:8px; display:flex; justify-content:space-between; color:#94a3b8; font-size:11px;">
    <span>Export Readiness Assessment Tool · Jordan Exports</span>
    <span>Generated ${date}</span>
  </div>

</body>
</html>`
}

module.exports = { generateReport }
