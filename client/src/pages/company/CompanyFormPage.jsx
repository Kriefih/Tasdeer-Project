import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { ArrowLeft, Save } from 'lucide-react'
import { companiesAPI } from '../../api'

const SECTORS = ['Food & Agriculture', 'Garment & Leather', 'Engineering & Electrical', 'Chemical & Cosmetics', 'Construction', 'Wood & Furniture', 'Plastic & Rubber', 'Medical Supplies', 'Mining', 'Packaging & Paper']
const GOVERNORATES = ['Amman', 'Zarqa', 'Irbid', 'Aqaba', 'Mafraq', 'Karak', 'Madaba', 'Jerash', 'Ajloun', 'Balqa', 'Tafileh', 'Ma\'an']

export default function CompanyFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  useEffect(() => {
    if (isEdit) {
      companiesAPI.getOne(id)
        .then(r => reset(r.data))
        .catch(() => toast.error('Failed to load company'))
    }
  }, [id])

  async function onSubmit(data) {
    setLoading(true)
    try {
      if (isEdit) {
        await companiesAPI.update(id, data)
        toast.success('Company updated!')
      } else {
        await companiesAPI.create(data)
        toast.success('Company created!')
      }
      navigate('/companies')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl">
      {/* Header */}
      <div className="page-header">
        <button onClick={() => navigate(-1)} className="btn-ghost mb-4 -ml-2 text-slate-500">
          <ArrowLeft size={16} /> Back
        </button>
        <h1 className="page-title">{isEdit ? 'Edit Company' : 'Add New Company'}</h1>
        <p className="page-subtitle">Fill in the SME's basic information</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="card p-6 space-y-5">

          <h3 className="font-bold text-slate-700 text-sm uppercase tracking-wide">Company Details</h3>

          <div className="form-group">
            <label className="label">Company Name *</label>
            <input className="input" placeholder="Al-Nour Trading Co." {...register('name', { required: 'Required' })} />
            {errors.name && <p className="error-msg">{errors.name.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="label">Sector *</label>
              <select className="input" {...register('sector', { required: 'Required' })}>
                <option value="">Select sector…</option>
                {SECTORS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              {errors.sector && <p className="error-msg">{errors.sector.message}</p>}
            </div>
            <div className="form-group">
              <label className="label">Governorate *</label>
              <select className="input" {...register('governorate', { required: 'Required' })}>
                <option value="">Select…</option>
                {GOVERNORATES.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
              {errors.governorate && <p className="error-msg">{errors.governorate.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="label">Phone Number</label>
              <input className="input" placeholder="+962 6 xxx xxxx" {...register('phone')} />
            </div>
            <div className="form-group">
              <label className="label">Email</label>
              <input className="input" type="email" placeholder="info@company.jo" {...register('email')} />
            </div>
          </div>

          <div className="form-group">
            <label className="label">Website URL</label>
            <input className="input" placeholder="https://company.jo" {...register('website')} />
          </div>

          <hr className="border-slate-100" />
          <h3 className="font-bold text-slate-700 text-sm uppercase tracking-wide">Contact Person</h3>

          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="label">Interviewed Person *</label>
              <input className="input" placeholder="Full name" {...register('contactName', { required: 'Required' })} />
              {errors.contactName && <p className="error-msg">{errors.contactName.message}</p>}
            </div>
            <div className="form-group">
              <label className="label">Job Title</label>
              <input className="input" placeholder="General Manager" {...register('contactTitle')} />
            </div>
          </div>

        </div>

        <div className="flex gap-3 mt-4">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={loading}>
            <Save size={16} />
            {loading ? 'Saving…' : isEdit ? 'Update Company' : 'Create Company'}
          </button>
        </div>
      </form>
    </div>
  )
}
