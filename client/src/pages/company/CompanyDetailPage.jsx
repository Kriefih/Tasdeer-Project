import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, ClipboardList, Plus, FileText, Calendar, BarChart2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { companiesAPI, assessmentsAPI } from '../../api'
import { LoadingSpinner, ScoreBadge } from '../../components/ui'
import api from '../../api/axios'

export default function CompanyDetailPage() {
  const { id }   = useParams()
  const navigate = useNavigate()
  const [company,     setCompany]     = useState(null)
  const [assessments, setAssessments] = useState([])
  const [loading,     setLoading]     = useState(true)
  const [starting,    setStarting]    = useState(false)

  useEffect(() => {
    Promise.all([
      companiesAPI.getOne(id),
      api.get(`/assessments/company/${id}`),
    ])
      .then(([compRes, assessRes]) => {
        setCompany(compRes.data)
        setAssessments(assessRes.data)
      })
      .catch(() => toast.error('Failed to load company'))
      .finally(() => setLoading(false))
  }, [id])

  async function startNewAssessment() {
    setStarting(true)
    try {
      await assessmentsAPI.start(id)
      navigate(`/companies/${id}/assess`)
    } catch {
      toast.error('Failed to start assessment')
    } finally {
      setStarting(false)
    }
  }

  if (loading) return <LoadingSpinner />
  if (!company) return null

  return (
    <div className="max-w-3xl">
      {/* Back */}
      <button onClick={() => navigate('/companies')} className="btn-ghost mb-5 -ml-2 text-slate-500">
        <ArrowLeft size={16}/> Back to Companies
      </button>

      {/* Company header */}
      <div className="card p-6 mb-6 animate-fade-up">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-primary-100 flex items-center justify-center shrink-0">
              <span className="text-primary-700 font-bold text-xl">{company.name.charAt(0)}</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{company.name}</h1>
              <p className="text-slate-500 text-sm mt-0.5">{company.sector} · {company.governorate}</p>
              <div className="flex flex-wrap gap-4 mt-3 text-sm text-slate-500">
                {company.contactName  && <span>👤 {company.contactName}{company.contactTitle ? ` · ${company.contactTitle}` : ''}</span>}
                {company.phone        && <span>📞 {company.phone}</span>}
                {company.email        && <span>✉️ {company.email}</span>}
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-2 shrink-0">
            <button onClick={startNewAssessment} className="btn-primary" disabled={starting}>
              <Plus size={15}/> {starting ? 'Starting…' : 'New Assessment'}
            </button>
            <Link to={`/companies/${id}/edit`} className="btn-secondary text-center">
              Edit Company
            </Link>
          </div>
        </div>
      </div>

      {/* Assessment history */}
      <div>
        <h2 className="font-bold text-slate-800 text-lg mb-3">Assessment History</h2>

        {assessments.length === 0 ? (
          <div className="card p-10 text-center animate-fade-up">
            <ClipboardList size={36} className="text-slate-300 mx-auto mb-3"/>
            <p className="font-semibold text-slate-600">No assessments yet</p>
            <p className="text-slate-400 text-sm mt-1 mb-4">Run the first assessment for this company</p>
            <button onClick={startNewAssessment} className="btn-primary inline-flex" disabled={starting}>
              <Plus size={15}/> Start Assessment
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {assessments.map((a, i) => (
              <div key={a.id}
                className={`card p-5 flex items-center justify-between gap-4 animate-fade-up stagger-${Math.min(i+1,5)}`}>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                    <FileText size={18} className="text-slate-500"/>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800">
                      Assessment #{assessments.length - i}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-400">
                      <Calendar size={11}/>
                      {a.submittedAt
                        ? `Submitted ${new Date(a.submittedAt).toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' })}`
                        : `Started ${new Date(a.createdAt).toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' })}`
                      }
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <ScoreBadge score={a.overallScore}/>
                  {a.status === 'SCORED' ? (
                    <Link to={`/assessments/${a.id}/results`} className="btn-primary text-xs py-1.5 px-3">
                      <BarChart2 size={13}/> View Results
                    </Link>
                  ) : (
                    <Link to={`/companies/${id}/assess`} className="btn-secondary text-xs py-1.5 px-3">
                      Continue
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
