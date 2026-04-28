import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, Building2, Pencil, ClipboardList, BarChart2 } from 'lucide-react'
import { companiesAPI } from '../../api'
import api from '../../api/axios'
import toast from 'react-hot-toast'

const SECTORS = ['All', 'Food & Agriculture', 'Garment & Leather', 'Engineering & Electrical', 'Chemical & Cosmetics', 'Construction', 'Wood & Furniture', 'Plastic & Rubber', 'Medical Supplies', 'Mining', 'Packaging & Paper']

export default function CompaniesPage() {
  const [companies, setCompanies] = useState([])
  const [search,    setSearch]    = useState('')
  const [sector,    setSector]    = useState('All')
  const [loading,   setLoading]   = useState(true)

  useEffect(() => {
    companiesAPI.getAll()
      .then(r => setCompanies(r.data))
      .catch(() => toast.error('Failed to load companies'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = companies.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase())
    const matchSector = sector === 'All' || c.sector === sector
    return matchSearch && matchSector
  })

  function readinessBadge(score) {
    if (score == null) return <span className="badge bg-slate-100 text-slate-500">Not assessed</span>
    if (score >= 70)   return <span className="badge badge-green">Ready · {Math.round(score)}%</span>
    if (score >= 40)   return <span className="badge badge-yellow">Developing · {Math.round(score)}%</span>
    return               <span className="badge badge-red">Not Ready · {Math.round(score)}%</span>
  }

  return (
    <div>
      <div className="page-header flex items-start justify-between">
        <div>
          <h1 className="page-title">Companies</h1>
          <p className="page-subtitle">{companies.length} companies registered</p>
        </div>
        <Link to="/companies/new" className="btn-primary">
          <Plus size={16}/> Add Company
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-6 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"/>
          <input className="input pl-10" placeholder="Search companies…"
            value={search} onChange={e => setSearch(e.target.value)}/>
        </div>
        <select className="input w-auto" value={sector} onChange={e => setSector(e.target.value)}>
          {SECTORS.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-slate-400">Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <Building2 size={40} className="text-slate-200 mx-auto mb-3"/>
            <p className="text-slate-500">No companies found</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left">
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Company</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Sector</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Governorate</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Readiness</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map(company => (
                <tr key={company.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary-100 flex items-center justify-center shrink-0">
                        <span className="text-primary-700 font-bold text-xs">{company.name.charAt(0)}</span>
                      </div>
                      <div>
                        <Link to={`/companies/${company.id}`}
                          className="font-semibold text-slate-800 hover:text-primary-600 transition-colors">
                          {company.name}
                        </Link>
                        <p className="text-xs text-slate-400">{company.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{company.sector}</td>
                  <td className="px-6 py-4 text-slate-600">{company.governorate}</td>
                  <td className="px-6 py-4">{readinessBadge(company.latestScore)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {/* Show Results button only if company has been assessed */}
                      {company.latestAssessmentId && (
                        <Link
                          to={`/assessments/${company.latestAssessmentId}/results`}
                          className="btn-secondary text-xs py-1.5 px-3"
                          title="View latest results"
                        >
                          <BarChart2 size={13}/> Results
                        </Link>
                      )}
                      <Link to={`/companies/${company.id}/assess`} className="btn-primary text-xs py-1.5 px-3">
                        <ClipboardList size={13}/> Assess
                      </Link>
                      <Link to={`/companies/${company.id}/edit`} className="btn-secondary text-xs py-1.5 px-3">
                        <Pencil size={13}/>
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
