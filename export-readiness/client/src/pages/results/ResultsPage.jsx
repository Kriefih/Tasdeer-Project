import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, ResponsiveContainer, Tooltip
} from 'recharts'
import { Download, ArrowLeft, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { assessmentsAPI } from '../../api'
import toast from 'react-hot-toast'

function ReadinessBand({ score }) {
  if (score >= 70) return (
    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-green-50 border border-green-200">
      <div className="w-3 h-3 rounded-full bg-green-500" />
      <span className="font-bold text-green-700 text-lg">Export Ready</span>
    </div>
  )
  if (score >= 40) return (
    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-yellow-50 border border-yellow-200">
      <div className="w-3 h-3 rounded-full bg-yellow-500" />
      <span className="font-bold text-yellow-700 text-lg">Developing</span>
    </div>
  )
  return (
    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-50 border border-red-200">
      <div className="w-3 h-3 rounded-full bg-red-500" />
      <span className="font-bold text-red-700 text-lg">Not Ready</span>
    </div>
  )
}

function PillarCard({ pillar, index }) {
  const pct = Math.round(pillar.score)
  const color = pct >= 70 ? 'bg-green-500' : pct >= 40 ? 'bg-yellow-500' : 'bg-red-500'
  return (
    <div className={`card p-5 animate-fade-up stagger-${index + 1}`}>
      <div className="flex items-start justify-between mb-3">
        <p className="font-semibold text-slate-800 text-sm">{pillar.name}</p>
        <span className="text-2xl font-bold text-slate-900">{pct}<span className="text-sm text-slate-400 font-normal">%</span></span>
      </div>
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
      </div>
      <p className="text-xs text-slate-400 mt-2">{pillar.questionsAnswered} questions answered</p>
    </div>
  )
}

export default function ResultsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    assessmentsAPI.getResults(id)
      .then(r => setResults(r.data))
      .catch(() => { toast.error('Failed to load results'); navigate('/companies') })
      .finally(() => setLoading(false))
  }, [id])

  async function downloadReport() {
    setDownloading(true)
    try {
      const res = await assessmentsAPI.getReport(id)
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
      const a = document.createElement('a')
      a.href = url
      a.download = `ERA_Report_${results.company.name.replace(/\s+/g, '_')}.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      toast.error('Failed to generate report')
    } finally {
      setDownloading(false)
    }
  }

  if (loading) return <div className="py-20 text-center text-slate-400">Loading results…</div>
  if (!results) return null

  const radarData = results.pillars.map(p => ({
    subject: p.name.replace(' Performance', '').replace(' and Organizational', ' & Org'),
    score: Math.round(p.score),
    fullMark: 100,
  }))

  return (
    <div className="max-w-4xl">
      {/* Back */}
      <button onClick={() => navigate('/companies')} className="btn-ghost mb-6 -ml-2 text-slate-500">
        <ArrowLeft size={16} /> Back to Companies
      </button>

      {/* Hero score */}
      <div className="card p-8 mb-6 animate-fade-up">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <p className="text-sm text-slate-400 font-medium mb-1">Assessment Results</p>
            <h1 className="text-3xl font-bold text-slate-900 mb-1">{results.company.name}</h1>
            <p className="text-slate-500 text-sm mb-4">{results.company.sector} · {results.company.governorate}</p>
            <ReadinessBand score={results.overallScore} />
          </div>
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-28 h-28 rounded-full border-4 border-primary-100 bg-primary-50">
              <span className="text-4xl font-bold text-primary-700">{Math.round(results.overallScore)}</span>
            </div>
            <p className="text-xs text-slate-400 mt-2 font-medium">Overall Score / 100</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Radar chart */}
        <div className="card p-6 animate-fade-up stagger-1">
          <h2 className="font-bold text-slate-800 mb-4">Performance Radar</h2>
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: '#64748b', fontFamily: 'Sora' }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9, fill: '#94a3b8' }} />
              <Radar name="Score" dataKey="score" stroke="#3d55f5" fill="#3d55f5" fillOpacity={0.15} strokeWidth={2} />
              <Tooltip
                contentStyle={{ borderRadius: '10px', border: '1px solid #e2e8f0', fontFamily: 'Sora', fontSize: 12 }}
                formatter={(v) => [`${v}%`, 'Score']}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Pillar breakdown */}
        <div className="space-y-3">
          {results.pillars.map((p, i) => <PillarCard key={p.id} pillar={p} index={i} />)}
        </div>
      </div>

      {/* Strengths & Gaps */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="card p-6 animate-fade-up">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={18} className="text-green-600" />
            <h2 className="font-bold text-slate-800">Top Strengths</h2>
          </div>
          <div className="space-y-3">
            {results.strengths.map((s, i) => (
              <div key={i} className="flex items-start gap-3 p-3 bg-green-50 rounded-xl">
                <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                  <span className="text-green-700 font-bold text-xs">{i + 1}</span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-700">{s.questionShort}</p>
                  <p className="text-xs text-slate-500">{s.pillarName} · Score: {s.score}/5</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6 animate-fade-up stagger-1">
          <div className="flex items-center gap-2 mb-4">
            <TrendingDown size={18} className="text-red-500" />
            <h2 className="font-bold text-slate-800">Priority Gaps</h2>
          </div>
          <div className="space-y-3">
            {results.gaps.map((g, i) => (
              <div key={i} className="flex items-start gap-3 p-3 bg-red-50 rounded-xl">
                <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                  <span className="text-red-600 font-bold text-xs">{i + 1}</span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-700">{g.questionShort}</p>
                  <p className="text-xs text-slate-500">{g.pillarName} · Score: {g.score}/5</p>
                  {g.recommendation && (
                    <p className="text-xs text-primary-600 mt-1 font-medium">→ {g.recommendation}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Download button */}
      <div className="flex justify-end">
        <button onClick={downloadReport} className="btn-primary" disabled={downloading}>
          <Download size={16} />
          {downloading ? 'Generating PDF…' : 'Download PDF Report'}
        </button>
      </div>
    </div>
  )
}
