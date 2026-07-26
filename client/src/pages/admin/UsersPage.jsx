import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { UserPlus, Shield, User, Eye } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import { useFetch } from '../../hooks'
import { LoadingSpinner, PageHeader } from '../../components/ui'

const ROLE_CONFIG = {
  ADMIN:  { label: 'Admin',  icon: Shield, color: 'bg-purple-100 text-purple-700' },
  EXPERT: { label: 'Expert', icon: User,   color: 'bg-blue-100 text-blue-700' },
  VIEWER: { label: 'Viewer', icon: Eye,    color: 'bg-slate-100 text-slate-600' },
}

export default function UsersPage() {
  const { data: users, loading, refetch } = useFetch(() => api.get('/users'))
  const [showForm, setShowForm] = useState(false)
  const [saving,   setSaving]   = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  async function onSubmit(data) {
    setSaving(true)
    try {
      await api.post('/users', data)
      toast.success('User created!')
      reset()
      setShowForm(false)
      refetch()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create user')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Users"
        subtitle="Manage who has access to the platform"
        action={
          <button onClick={() => setShowForm(s => !s)} className="btn-primary">
            <UserPlus size={16} /> {showForm ? 'Cancel' : 'Add User'}
          </button>
        }
      />

      {/* Add user form */}
      {showForm && (
        <div className="card p-6 mb-6 animate-fade-up border-primary-100">
          <h3 className="font-bold text-slate-800 mb-4">New User</h3>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="form-group">
                <label className="label">Full Name *</label>
                <input className="input" placeholder="Ahmad Al-Khalidi" {...register('name', { required: 'Required' })} />
                {errors.name && <p className="error-msg">{errors.name.message}</p>}
              </div>
              <div className="form-group">
                <label className="label">Email *</label>
                <input className="input" type="email" placeholder="ahmad@era.jo" {...register('email', { required: 'Required' })} />
                {errors.email && <p className="error-msg">{errors.email.message}</p>}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="form-group">
                <label className="label">Password *</label>
                <input className="input" type="password" placeholder="Min. 6 characters" {...register('password', { required: 'Required', minLength: { value: 6, message: 'Min 6 characters' } })} />
                {errors.password && <p className="error-msg">{errors.password.message}</p>}
              </div>
              <div className="form-group">
                <label className="label">Role *</label>
                <select className="input" {...register('role', { required: 'Required' })}>
                  <option value="">Select role…</option>
                  <option value="EXPERT">Expert — Can run assessments</option>
                  <option value="VIEWER">Viewer — Read only</option>
                  <option value="ADMIN">Admin — Full access</option>
                </select>
                {errors.role && <p className="error-msg">{errors.role.message}</p>}
              </div>
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? 'Creating…' : 'Create User'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Users list */}
      <div className="card overflow-hidden">
        {loading ? (
          <LoadingSpinner />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">User</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Role</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {(users ?? []).map(user => {
                const role = ROLE_CONFIG[user.role] ?? ROLE_CONFIG.VIEWER
                const RoleIcon = role.icon
                return (
                  <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center shrink-0">
                          <span className="text-primary-700 font-bold text-xs">{user.name.charAt(0).toUpperCase()}</span>
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800">{user.name}</p>
                          <p className="text-xs text-slate-400">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`badge ${role.color} inline-flex items-center gap-1.5`}>
                        <RoleIcon size={11} /> {role.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-xs">
                      {new Date(user.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
