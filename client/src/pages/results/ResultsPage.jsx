import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, ResponsiveContainer, Tooltip
} from 'recharts'
import {
  ArrowLeft, Download, TrendingUp, TrendingDown,
  CheckCircle2, AlertTriangle, Building2, Calendar,
  Globe2, Award, RefreshCw, ChevronRight, Sparkles,
  X, Link2, Loader2, Save, ChevronDown, ChevronUp
} from 'lucide-react'
import { assessmentsAPI } from '../../api'
import api from '../../api/axios'
import toast from 'react-hot-toast'

// ── Helpers ───────────────────────────────────────────────────────────────
function getScoreColor(score) {
  if (score >= 70) return { text: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0', label: 'Export Ready' }
  if (score >= 40) return { text: '#d97706', bg: '#fffbeb', border: '#fde68a', label: 'Developing' }
  return { text: '#dc2626', bg: '#fef2f2', border: '#fecaca', label: 'Not Ready' }
}
function getPillarColor(i) {
  return ['#3d55f5','#0ea5e9','#16a34a','#d97706','#8b5cf6'][i] || '#3d55f5'
}

// ── Score Ring ─────────────────────────────────────────────────────────────
function ScoreRing({ score }) {
  const c = getScoreColor(score)
  const r = 54, circ = 2 * Math.PI * r
  const offset = circ - (score / 100) * circ
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-36 h-36">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 140 140">
          <circle cx="70" cy="70" r={r} fill="none" stroke="#e2e8f0" strokeWidth="10"/>
          <circle cx="70" cy="70" r={r} fill="none" stroke={c.text} strokeWidth="10"
            strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
            style={{transition:'stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)'}}/>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-black text-slate-900 leading-none">{Math.round(score)}</span>
          <span className="text-xs text-slate-400 font-semibold mt-0.5">/ 100</span>
        </div>
      </div>
      <div className="mt-3 px-4 py-1.5 rounded-full text-sm font-bold border"
        style={{color:c.text,backgroundColor:c.bg,borderColor:c.border}}>
        {c.label}
      </div>
    </div>
  )
}

// ── Pillar Bar ─────────────────────────────────────────────────────────────
function PillarBar({ pillar, index, delay }) {
  const [width, setWidth] = useState(0)
  const pct = Math.round(pillar.score)
  const color = getPillarColor(index)
  const c = getScoreColor(pillar.score)
  useEffect(() => {
    const t = setTimeout(() => setWidth(pct), 100 + delay)
    return () => clearTimeout(t)
  }, [pct, delay])
  return (
    <div className="animate-fade-up" style={{animationDelay:`${delay}ms`}}>
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full" style={{backgroundColor:color}}/>
          <span className="text-sm font-semibold text-slate-700">
            {pillar.name.replace(' Performance','').replace(' & Organizational',' & Org')}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium px-2 py-0.5 rounded-full"
            style={{color:c.text,backgroundColor:c.bg}}>{c.label}</span>
          <span className="text-sm font-bold text-slate-900 w-8 text-right">{pct}%</span>
        </div>
      </div>
      <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-1000 ease-out"
          style={{width:`${width}%`,backgroundColor:color}}/>
      </div>
      <p className="text-xs text-slate-400 mt-1">{pillar.questionsAnswered} questions answered</p>
    </div>
  )
}

// ── Strength Card ──────────────────────────────────────────────────────────
function StrengthCard({ item, index }) {
  return (
    <div className="flex items-start gap-3 p-4 rounded-xl border border-green-100 bg-green-50 animate-fade-up"
      style={{animationDelay:`${index*80}ms`}}>
      <div className="w-7 h-7 rounded-full bg-green-500 flex items-center justify-center shrink-0 mt-0.5">
        <CheckCircle2 size={14} className="text-white"/>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-800 leading-snug">{item.questionShort}</p>
        <div className="flex items-center gap-2 mt-1.5">
          <span className="text-xs text-slate-500">{item.pillarName}</span>
          <span className="text-xs text-slate-300">•</span>
          <div className="flex gap-0.5">
            {[1,2,3,4,5].map(i=>(
              <div key={i} className={`w-3.5 h-1.5 rounded-full ${i<=item.score?'bg-green-500':'bg-slate-200'}`}/>
            ))}
          </div>
          <span className="text-xs font-bold text-green-600">{item.score}/5</span>
        </div>
      </div>
    </div>
  )
}

// ── Gap Card ───────────────────────────────────────────────────────────────
function GapCard({ item, index }) {
  return (
    <div className="flex items-start gap-3 p-4 rounded-xl border border-red-100 bg-red-50 animate-fade-up"
      style={{animationDelay:`${index*80}ms`}}>
      <div className="w-7 h-7 rounded-full bg-red-500 flex items-center justify-center shrink-0 mt-0.5">
        <AlertTriangle size={14} className="text-white"/>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-800 leading-snug">{item.questionShort}</p>
        <div className="flex items-center gap-2 mt-1.5">
          <span className="text-xs text-slate-500">{item.pillarName}</span>
          <span className="text-xs text-slate-300">•</span>
          <div className="flex gap-0.5">
            {[1,2,3,4,5].map(i=>(
              <div key={i} className={`w-3.5 h-1.5 rounded-full ${i<=item.score?'bg-red-500':'bg-slate-200'}`}/>
            ))}
          </div>
          <span className="text-xs font-bold text-red-600">{item.score}/5</span>
        </div>
        {item.recommendation && (
          <div className="mt-2 flex items-start gap-1.5">
            <ChevronRight size={12} className="text-primary-500 mt-0.5 shrink-0"/>
            <p className="text-xs text-primary-700 font-medium leading-snug">{item.recommendation}</p>
          </div>
        )}
      </div>
    </div>
  )
}

// ── Custom Radar Tooltip ───────────────────────────────────────────────────
function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  return (
    <div className="card px-3 py-2 shadow-lg text-xs">
      <p className="font-bold text-slate-800">{payload[0].payload.subject}</p>
      <p className="text-primary-600 font-semibold mt-0.5">{payload[0].value}%</p>
    </div>
  )
}

// ── AI Recommendations Section ─────────────────────────────────────────────
function AIRecommendationsSection({ assessmentId, gaps, savedRecommendations }) {
  const [urls,      setUrls]      = useState(['','',''])
  const [loading,   setLoading]   = useState(false)
  const [result,    setResult]    = useState(savedRecommendations || '')
  const [saved,     setSaved]     = useState(!!savedRecommendations)
  const [collapsed, setCollapsed] = useState(!!savedRecommendations)
  const resultRef = useRef(null)

  function handleUrlChange(index, value) {
    const u = [...urls]; u[index] = value; setUrls(u)
  }
  function clearUrl(index) {
    const u = [...urls]; u[index] = ''; setUrls(u)
  }

  async function handleGenerate() {
    const validUrls = urls.filter(u => u.trim() !== '')
    if (validUrls.length === 0) { toast.error('Please enter at least one URL'); return }
    const urlPattern = /^https?:\/\/.+/
    for (const url of validUrls) {
      if (!urlPattern.test(url)) {
        toast.error(`Invalid URL: ${url} — must start with http:// or https://`)
        return
      }
    }
    setLoading(true); setSaved(false)
    try {
      const res = await api.post('/ai/recommendations', {
        assessmentId,
        urls: validUrls,
        gaps: gaps.map(g => ({ questionShort: g.questionShort, pillarName: g.pillarName, score: g.score })),
      })
      setResult(res.data.recommendations)
      setSaved(true)
      toast.success('AI recommendations generated and saved!')
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth' }), 200)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate recommendations')
    } finally {
      setLoading(false)
    }
  }

  function formatResult(text) {
    return text.split('\n').map((line, i) => {
      const bold = line.replace(/\*\*(.*?)\*\*/g, '$1')
      if (line.startsWith('**') || (line.includes('**') && line.trim().startsWith('**'))) {
        return <p key={i} className="font-bold text-slate-800 mt-4 mb-1 first:mt-0">{bold}</p>
      }
      if (line.trim() === '') return <br key={i}/>
      return <p key={i} className="text-sm text-slate-700 leading-relaxed">{line}</p>
    })
  }

  return (
    <div className="card overflow-hidden animate-fade-up">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-purple-50 to-blue-50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-purple-100 flex items-center justify-center">
            <Sparkles size={18} className="text-purple-600"/>
          </div>
          <div>
            <h2 className="font-bold text-slate-800">AI-Powered Recommendations</h2>
            <p className="text-xs text-slate-500 mt-0.5">Powered by Google Gemini · Based on your provided reference sources</p>
          </div>
        </div>
        {result && (
          <button onClick={() => setCollapsed(c => !c)} className="btn-ghost text-slate-500 text-xs">
            {collapsed ? <><ChevronDown size={14}/> Show</> : <><ChevronUp size={14}/> Hide</>}
          </button>
        )}
      </div>

      {!collapsed && (
        <div className="p-6">
          {/* How it works */}
          <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl mb-5">
            <p className="text-xs text-blue-700 font-semibold mb-1">How this works</p>
            <p className="text-xs text-blue-600 leading-relaxed">
              Enter up to 3 URLs of relevant websites (e.g., export guidelines, certification bodies,
              sector reports). Gemini will read their content and generate specific recommendations
              based on this company's priority gaps — sourced only from the URLs you provide.
            </p>
          </div>

          {/* Gaps summary */}
          <div className="mb-5">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Gaps to be addressed</p>
            <div className="flex flex-col gap-2">
              {gaps.map((g, i) => (
                <div key={i} className="flex items-center gap-2 text-xs">
                  <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                    <span className="text-red-600 font-bold text-[10px]">{i+1}</span>
                  </div>
                  <span className="text-slate-600">{g.questionShort}</span>
                  <span className="text-slate-300">·</span>
                  <span className="text-red-500 font-semibold">{g.score}/5</span>
                </div>
              ))}
            </div>
          </div>

          {/* URL inputs */}
          <div className="mb-5">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Reference URLs (up to 3)</p>
            <div className="space-y-2.5">
              {urls.map((url, i) => (
                <div key={i} className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200 bg-white focus-within:ring-2 focus-within:ring-primary-400 focus-within:border-transparent transition-all">
                  <Link2 size={14} className="text-slate-400 shrink-0"/>
                  <input
                    type="url"
                    value={url}
                    onChange={e => handleUrlChange(i, e.target.value)}
                    placeholder={`https://example.com/relevant-page`}
                    className="flex-1 text-sm text-slate-700 placeholder-slate-300 outline-none bg-transparent"
                  />
                  {url && (
                    <button onClick={() => clearUrl(i)}>
                      <X size={13} className="text-slate-400 hover:text-slate-600 transition-colors"/>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Generate button */}
          <button onClick={handleGenerate} disabled={loading} className="btn-primary w-full justify-center py-3">
            {loading
              ? <><Loader2 size={16} className="animate-spin"/> Reading sources &amp; generating recommendations…</>
              : <><Sparkles size={16}/> Generate AI Recommendations</>
            }
          </button>

          {/* Result */}
          {result && (
            <div ref={resultRef} className="mt-6">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">AI Generated Recommendations</p>
                {saved && (
                  <span className="flex items-center gap-1.5 text-xs text-green-600 font-semibold">
                    <Save size={12}/> Saved to report
                  </span>
                )}
              </div>
              <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl leading-relaxed">
                {formatResult(result)}
              </div>
              <p className="text-xs text-slate-400 mt-2 text-center">
                These recommendations are sourced from the URLs you provided and saved automatically.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Collapsed preview */}
      {collapsed && result && (
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-100">
          <p className="text-xs text-slate-500 truncate">{result.substring(0, 120)}…</p>
        </div>
      )}
    </div>
  )
}

// ── Main Component ─────────────────────────────────────────────────────────
export default function ResultsPage() {
  const { id }   = useParams()
  const navigate = useNavigate()
  const [results,     setResults]     = useState(null)
  const [loading,     setLoading]     = useState(true)
  const [downloading, setDownloading] = useState(false)
  const [savedAI,     setSavedAI]     = useState(null)

  useEffect(() => {
    async function load() {
      try {
        const [resultsRes, aiRes] = await Promise.allSettled([
          assessmentsAPI.getResults(id),
          api.get(`/ai/recommendations/${id}`),
        ])
        if (resultsRes.status === 'fulfilled') setResults(resultsRes.value.data)
        if (aiRes.status === 'fulfilled')      setSavedAI(aiRes.value.data.recommendations)
      } catch {
        toast.error('Failed to load results')
        navigate('/companies')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  async function downloadReport() {
    setDownloading(true)
    try {
      const res = await assessmentsAPI.getReport(id)
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
      const a   = document.createElement('a')
      a.href = url
      a.download = `ERA_Report_${results.company.name.replace(/\s+/g,'_')}.pdf`
      a.click()
      URL.revokeObjectURL(url)
      toast.success('Report downloaded!')
    } catch {
      toast.error('Failed to generate report')
    } finally {
      setDownloading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-12 h-12 rounded-2xl bg-primary-100 flex items-center justify-center animate-pulse">
          <Award size={24} className="text-primary-600"/>
        </div>
        <div className="text-center">
          <p className="font-bold text-slate-700">Loading results…</p>
          <p className="text-slate-400 text-sm mt-1">Calculating scores and insights</p>
        </div>
      </div>
    )
  }

  if (!results) return null

  const { company, overallScore, readiness, pillars, strengths, gaps, recommendations, submittedAt } = results
  const scoreConfig = getScoreColor(overallScore)
  const radarData   = pillars.map(p => ({
    subject:  p.name.replace(' Performance','').replace(' & Organizational',' & Org'),
    score:    Math.round(p.score),
    fullMark: 100,
  }))
  const formattedDate = new Date(submittedAt || Date.now()).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric'
  })

  return (
    <div className="max-w-5xl mx-auto">

      {/* Top nav */}
      <div className="flex items-center justify-between mb-6 animate-fade-up">
        <button onClick={() => navigate(`/companies/${company.id}`)} className="btn-ghost -ml-2 text-slate-500">
          <ArrowLeft size={16}/> Back to Company
        </button>
        <button onClick={downloadReport} disabled={downloading} className="btn-primary">
          {downloading
            ? <><RefreshCw size={15} className="animate-spin"/> Generating…</>
            : <><Download size={15}/> Download PDF Report</>
          }
        </button>
      </div>

      {/* Hero card */}
      <div className="card p-6 mb-6 animate-fade-up stagger-1">
        <div className="flex flex-col md:flex-row gap-6 items-start">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-3">
              <span className="badge badge-blue text-xs">Assessment Report</span>
              <span className="text-slate-300">•</span>
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <Calendar size={11}/> {formattedDate}
              </span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 mb-1">{company.name}</h1>
            <div className="flex flex-wrap gap-3 text-sm text-slate-500">
              <span className="flex items-center gap-1.5"><Building2 size={13} className="text-slate-400"/>{company.sector}</span>
              <span className="flex items-center gap-1.5"><Globe2 size={13} className="text-slate-400"/>{company.governorate}</span>
            </div>
            <div className="mt-4 p-3 rounded-xl text-sm font-medium border"
              style={{color:scoreConfig.text,backgroundColor:scoreConfig.bg,borderColor:scoreConfig.border}}>
              {readiness.label === 'Export Ready' && '✅ This company demonstrates strong export readiness and is well-positioned to pursue international markets.'}
              {readiness.label === 'Developing'   && '⚠️ This company shows potential but has gaps that should be addressed before exporting.'}
              {readiness.label === 'Not Ready'    && '🔴 This company requires significant preparation before pursuing export markets.'}
            </div>
          </div>
          <div className="shrink-0 flex flex-col items-center">
            <ScoreRing score={overallScore}/>
            <p className="text-xs text-slate-400 mt-2 font-medium">Overall Readiness Score</p>
          </div>
        </div>
      </div>

      {/* Radar + Pillars */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-6">
        <div className="card p-6 lg:col-span-2 animate-fade-up stagger-2">
          <h2 className="font-bold text-slate-800 mb-1">Performance Radar</h2>
          <p className="text-xs text-slate-400 mb-4">Score per pillar (0–100)</p>
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={radarData} margin={{top:10,right:20,bottom:10,left:20}}>
              <PolarGrid stroke="#e2e8f0"/>
              <PolarAngleAxis dataKey="subject" tick={{fontSize:10,fill:'#64748b',fontFamily:'Sora, sans-serif'}}/>
              <PolarRadiusAxis angle={90} domain={[0,100]} tick={{fontSize:8,fill:'#94a3b8'}} tickCount={4}/>
              <Radar name="Score" dataKey="score" stroke="#3d55f5" fill="#3d55f5" fillOpacity={0.12}
                strokeWidth={2.5} dot={{fill:'#3d55f5',r:4}}/>
              <Tooltip content={<CustomTooltip/>}/>
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <div className="card p-6 lg:col-span-3 animate-fade-up stagger-3">
          <h2 className="font-bold text-slate-800 mb-1">Pillar Breakdown</h2>
          <p className="text-xs text-slate-400 mb-5">Scores across all assessment pillars</p>
          <div className="space-y-5">
            {pillars.map((p, i) => <PillarBar key={p.id||i} pillar={p} index={i} delay={i*100}/>)}
          </div>
        </div>
      </div>

      {/* Strengths & Gaps */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="card p-6 animate-fade-up stagger-4">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-xl bg-green-100 flex items-center justify-center">
              <TrendingUp size={16} className="text-green-600"/>
            </div>
            <div>
              <h2 className="font-bold text-slate-800 text-sm">Top Strengths</h2>
              <p className="text-xs text-slate-400">Highest scoring areas</p>
            </div>
          </div>
          <div className="space-y-3">
            {strengths?.length > 0
              ? strengths.map((s,i) => <StrengthCard key={i} item={s} index={i}/>)
              : <p className="text-sm text-slate-400 text-center py-4">No strength data available</p>
            }
          </div>
        </div>
        <div className="card p-6 animate-fade-up stagger-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-xl bg-red-100 flex items-center justify-center">
              <TrendingDown size={16} className="text-red-500"/>
            </div>
            <div>
              <h2 className="font-bold text-slate-800 text-sm">Priority Gaps</h2>
              <p className="text-xs text-slate-400">Areas needing immediate attention</p>
            </div>
          </div>
          <div className="space-y-3">
            {gaps?.length > 0
              ? gaps.map((g,i) => <GapCard key={i} item={g} index={i}/>)
              : <p className="text-sm text-slate-400 text-center py-4">No gaps identified</p>
            }
          </div>
        </div>
      </div>

      {/* Action plan */}
      {recommendations?.length > 0 && (
        <div className="card p-6 mb-6 animate-fade-up">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-xl bg-primary-100 flex items-center justify-center">
              <Award size={16} className="text-primary-600"/>
            </div>
            <div>
              <h2 className="font-bold text-slate-800 text-sm">Recommended Action Plan</h2>
              <p className="text-xs text-slate-400">Steps to improve export readiness</p>
            </div>
          </div>
          <div className="space-y-3">
            {recommendations.map((rec,i) => (
              <div key={i} className="flex items-start gap-3 p-4 rounded-xl bg-primary-50 border border-primary-100 animate-fade-up"
                style={{animationDelay:`${i*80}ms`}}>
                <div className="w-6 h-6 rounded-full bg-primary-500 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-white font-bold text-xs">{i+1}</span>
                </div>
                <div>
                  <p className="text-xs font-bold text-primary-600 uppercase tracking-wide mb-1">{rec.pillar}</p>
                  <p className="text-sm text-slate-700 leading-relaxed">{rec.recommendation}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI Recommendations */}
      {gaps?.length > 0 && (
        <div className="mb-6">
          <AIRecommendationsSection
            assessmentId={id}
            gaps={gaps}
            savedRecommendations={savedAI}
          />
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between py-4 border-t border-slate-100 animate-fade-up">
        <Link to="/companies" className="btn-ghost text-slate-500">
          <ArrowLeft size={15}/> All Companies
        </Link>
        <div className="flex gap-3">
          <Link to={`/companies/${company.id}`} className="btn-secondary">View Company Profile</Link>
          <button onClick={downloadReport} disabled={downloading} className="btn-primary">
            {downloading
              ? <><RefreshCw size={15} className="animate-spin"/> Generating…</>
              : <><Download size={15}/> Download PDF</>
            }
          </button>
        </div>
      </div>

    </div>
  )
}
