import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Building2, ClipboardCheck, TrendingUp, AlertCircle, Plus, ArrowRight, BarChart2 } from 'lucide-react'
import { dashboardAPI, companiesAPI } from '../../api'
import { useAuthStore } from '../../store/authStore'

function StatCard({ icon: Icon, label, value, color, delay }) {
  return (
    <div className={`card p-6 animate-fade-up stagger-${delay}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500 font-medium">{label}</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{value ?? '—'}</p>
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon size={20}/>
        </div>
      </div>
    </div>
  )
}

function readinessColor(score) {
  if (score == null) return 'badge bg-slate-100 text-slate-500'
  if (score >= 70)   return 'badge badge-green'
  if (score >= 40)   return 'badge badge-yellow'
  return               'badge badge-red'
}

function readinessLabel(score) {
  if (score == null) return 'Not assessed'
  if (score >= 70)   return `Ready · ${Math.round(score)}%`
  if (score >= 40)   return `Developing · ${Math.round(score)}%`
  return               `Not Ready · ${Math.round(score)}%`
}

export default function DashboardPage() {
  const { user } = useAuthStore()
  const [stats,           setStats]           = useState(null)
  const [recentCompanies, setRecentCompanies] = useState([])

  useEffect(() => {
    dashboardAPI.getStats().then(r => setStats(r.data)).catch(() => {})
    companiesAPI.getAll().then(r => setRecentCompanies(r.data.slice(0, 5))).catch(() => {})
  }, [])

  return (
    <div>
      {/* Header */}
      <div className="page-header flex items-start justify-between">
        <div>
          <h1 className="page-title">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="page-subtitle">Here's an overview of all assessments</p>
        </div>
        <Link to="/companies/new" className="btn-primary">
          <Plus size={16}/> New Company
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Building2}      label="Total Companies"      value={stats?.totalCompanies}  color="bg-blue-50 text-blue-600"   delay={1}/>
        <StatCard icon={ClipboardCheck} label="Assessments Done"     value={stats?.totalAssessments} color="bg-green-50 text-green-600" delay={2}/>
        <StatCard icon={TrendingUp}     label="Avg. Readiness Score" value={stats?.avgScore ? `${Math.round(stats.avgScore)}%` : null} color="bg-purple-50 text-purple-600" delay={3}/>
        <StatCard icon={AlertCircle}    label="Need Attention"       value={stats?.needAttention}   color="bg-red-50 text-red-600"     delay={4}/>
      </div>

      {/* Recent companies */}
      <div className="card animate-fade-up stagger-5">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="font-bold text-slate-800">Recent Companies</h2>
          <Link to="/companies" className="text-sm text-primary-600 font-medium flex items-center gap-1 hover:gap-2 transition-all">
            View all <ArrowRight size={14}/>
          </Link>
        </div>

        {recentCompanies.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Building2 size={40} className="text-slate-300 mx-auto mb-3"/>
            <p className="text-slate-500 font-medium">No companies yet</p>
            <p className="text-slate-400 text-sm mt-1">Add your first company to get started</p>
            <Link to="/companies/new" className="btn-primary mt-4 inline-flex">
              <Plus size={16}/> Add Company
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {recentCompanies.map(company => (
              <div key={company.id} className="flex items-center justify-between px-6 py-4 hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-primary-100 flex items-center justify-center">
                    <span className="text-primary-700 font-bold text-sm">{company.name.charAt(0)}</span>
                  </div>
                  <div>
                    <Link to={`/companies/${company.id}`}
                      className="font-semibold text-slate-800 text-sm hover:text-primary-600 transition-colors">
                      {company.name}
                    </Link>
                    <p className="text-xs text-slate-400">{company.sector} · {company.governorate}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {company.latestScore != null && (
                    <span className={`${readinessColor(company.latestScore)} text-xs`}>
                      {readinessLabel(company.latestScore)}
                    </span>
                  )}

                  {/* View Results button — only if assessed */}
                  {company.latestAssessmentId && (
                    <Link
                      to={`/assessments/${company.latestAssessmentId}/results`}
                      className="btn-secondary text-xs py-1.5 px-3"
                      title="View latest results"
                    >
                      <BarChart2 size={13}/> Results
                    </Link>
                  )}

                  <Link to={`/companies/${company.id}/assess`} className="btn-secondary text-xs py-1.5 px-3">
                    Assess
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
