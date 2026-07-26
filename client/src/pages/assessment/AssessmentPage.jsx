import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ChevronLeft, ChevronRight, Send, Save } from 'lucide-react'
import { assessmentsAPI, companiesAPI, questionsAPI } from '../../api'

function ScoreSelector({ question, value, onChange }) {
  return (
    <div className="card p-5 animate-fade-up">
      <div className="flex gap-4">
        <span className="text-xs font-bold text-primary-400 bg-primary-50 rounded-lg px-2 py-1 h-fit shrink-0 mt-0.5">
          {question.number}
        </span>
        <div className="flex-1">
          <p className="font-medium text-slate-800 text-sm leading-relaxed mb-1">
            {question.questionText}
          </p>
          {question.helpText && (
            <details className="mb-3">
              <summary className="text-xs text-primary-600 cursor-pointer font-medium">View scoring guide</summary>
              <div className="mt-2 text-xs text-slate-500 bg-slate-50 rounded-lg p-3 whitespace-pre-line leading-relaxed">
                {question.helpText}
              </div>
            </details>
          )}
          <div className="flex gap-2 mt-3">
            {[1, 2, 3, 4, 5].map(score => (
              <button
                key={score}
                type="button"
                onClick={() => onChange(question.id, score)}
                className={`score-option ${value === score ? 'selected' : ''}`}
              >
                {score}
              </button>
            ))}
            <div className="flex items-center gap-3 ml-2 text-xs text-slate-400">
              <span>Poor</span>
              <span>→</span>
              <span>Excellent</span>
            </div>
          </div>
          <textarea
            className="input mt-3 text-xs resize-none"
            rows={2}
            placeholder="Add observations or notes (optional)…"
            onChange={e => onChange(question.id, value, e.target.value)}
          />
        </div>
      </div>
    </div>
  )
}

export default function AssessmentPage() {
  const { id: companyId } = useParams()
  const navigate = useNavigate()

  const [company,      setCompany]      = useState(null)
  const [pillars,      setPillars]      = useState([])
  const [assessmentId, setAssessmentId] = useState(null)
  const [currentPillar, setCurrentPillar] = useState(0)
  const [responses,    setResponses]    = useState({})
  const [saving,       setSaving]       = useState(false)
  const [submitting,   setSubmitting]   = useState(false)

  useEffect(() => {
    async function init() {
      try {
        const [compRes, pillarsRes, assessRes] = await Promise.all([
          companiesAPI.getOne(companyId),
          questionsAPI.getPillars(),
          assessmentsAPI.start(companyId),
        ])
        setCompany(compRes.data)

        // Flatten questions from sections into each pillar
        const pillarsWithQuestions = pillarsRes.data.map(pillar => ({
          ...pillar,
          questions: pillar.sections.flatMap(s => s.questions)
        }))

        setPillars(pillarsWithQuestions)
        setAssessmentId(assessRes.data.id)
      } catch (err) {
        console.error(err)
        toast.error('Failed to load assessment')
        navigate('/companies')
      }
    }
    init()
  }, [companyId])

  const handleChange = useCallback((questionId, score, notes) => {
    setResponses(prev => ({
      ...prev,
      [questionId]: {
        score: score ?? prev[questionId]?.score,
        notes: notes ?? prev[questionId]?.notes
      }
    }))
  }, [])

  async function saveResponses() {
    if (!assessmentId) return
    setSaving(true)
    try {
      const currentQuestions = pillars[currentPillar]?.questions ?? []
      const toSave = currentQuestions
        .filter(q => responses[q.id]?.score != null)
        .map(q => ({
          questionId: q.id,
          score: responses[q.id].score,
          notes: responses[q.id].notes ?? ''
        }))
      if (toSave.length > 0) {
        await assessmentsAPI.saveResponse(assessmentId, { responses: toSave })
        toast.success('Progress saved')
      }
    } catch {
      toast.error('Failed to save')
    } finally {
      setSaving(false)
    }
  }

  async function handleNext() {
    await saveResponses()
    if (currentPillar < pillars.length - 1) {
      setCurrentPillar(p => p + 1)
      window.scrollTo(0, 0)
    }
  }

  async function handleSubmit() {
    await saveResponses()
    setSubmitting(true)
    try {
      await assessmentsAPI.submit(assessmentId)
      toast.success('Assessment submitted!')
      navigate(`/assessments/${assessmentId}/results`)
    } catch {
      toast.error('Failed to submit')
    } finally {
      setSubmitting(false)
    }
  }

  const isLastPillar = currentPillar === pillars.length - 1
  const pillar = pillars[currentPillar]
  const answeredInPillar = pillar?.questions?.filter(q => responses[q.id]?.score != null).length ?? 0
  const totalInPillar    = pillar?.questions?.length ?? 0
  const overallAnswered  = Object.values(responses).filter(r => r.score != null).length
  const overallTotal     = pillars.reduce((s, p) => s + (p.questions?.length ?? 0), 0)

  if (!company || pillars.length === 0) {
    return <div className="py-20 text-center text-slate-400">Loading assessment…</div>
  }

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <p className="text-sm text-slate-400 font-medium mb-1">Assessing</p>
        <h1 className="text-2xl font-bold text-slate-900">{company.name}</h1>
        <p className="text-slate-500 text-sm">{company.sector} · {company.governorate}</p>
      </div>

      <div className="card p-4 mb-6">
        <div className="flex items-center justify-between mb-2 text-xs font-medium text-slate-500">
          <span>Overall Progress</span>
          <span>{overallAnswered} / {overallTotal} questions answered</span>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary-500 rounded-full transition-all duration-500"
            style={{ width: `${overallTotal > 0 ? (overallAnswered / overallTotal) * 100 : 0}%` }}
          />
        </div>
      </div>

      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {pillars.map((p, i) => {
          const answered = p.questions?.filter(q => responses[q.id]?.score != null).length ?? 0
          const total    = p.questions?.length ?? 0
          const done     = answered === total && total > 0
          return (
            <button
              key={p.id}
              onClick={() => setCurrentPillar(i)}
              className={`shrink-0 px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                i === currentPillar
                  ? 'bg-primary-600 text-white border-primary-600'
                  : done
                  ? 'bg-green-50 text-green-700 border-green-200'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-primary-300'
              }`}
            >
              {i + 1}. {p.name.replace(' Performance', '').replace(' & Organizational', ' & Org')} {done ? '✓' : `(${answered}/${total})`}
            </button>
          )
        })}
      </div>

      <div className="mb-4">
        <h2 className="text-xl font-bold text-slate-800">{pillar?.name}</h2>
        <p className="text-slate-400 text-sm">{answeredInPillar} of {totalInPillar} answered</p>
      </div>

      <div className="space-y-4 mb-6">
        {pillar?.questions?.map(q => (
          <ScoreSelector
            key={q.id}
            question={q}
            value={responses[q.id]?.score ?? null}
            onChange={handleChange}
          />
        ))}
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-slate-100">
        <button
          onClick={() => { if (currentPillar > 0) { setCurrentPillar(p => p - 1); window.scrollTo(0, 0) } }}
          disabled={currentPillar === 0}
          className="btn-secondary"
        >
          <ChevronLeft size={16} /> Previous
        </button>

        <button onClick={saveResponses} className="btn-ghost text-slate-500" disabled={saving}>
          <Save size={15} /> {saving ? 'Saving…' : 'Save'}
        </button>

        {isLastPillar ? (
          <button onClick={handleSubmit} className="btn-primary" disabled={submitting}>
            <Send size={15} /> {submitting ? 'Submitting…' : 'Submit Assessment'}
          </button>
        ) : (
          <button onClick={handleNext} className="btn-primary">
            Next <ChevronRight size={16} />
          </button>
        )}
      </div>
    </div>
  )
}
