import { Loader2, AlertCircle, InboxIcon } from 'lucide-react'

// ── Loading spinner ───────────────────────────────────────────────
export function LoadingSpinner({ text = 'Loading…' }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-3">
      <Loader2 size={28} className="text-primary-400 animate-spin" />
      <p className="text-slate-400 text-sm">{text}</p>
    </div>
  )
}

// ── Empty state ───────────────────────────────────────────────────
export function EmptyState({ title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
      <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center">
        <InboxIcon size={24} className="text-slate-400" />
      </div>
      <div>
        <p className="font-semibold text-slate-700">{title}</p>
        {description && <p className="text-slate-400 text-sm mt-1">{description}</p>}
      </div>
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}

// ── Error state ───────────────────────────────────────────────────
export function ErrorState({ message = 'Something went wrong', onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
      <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center">
        <AlertCircle size={24} className="text-red-400" />
      </div>
      <div>
        <p className="font-semibold text-slate-700">Error</p>
        <p className="text-slate-400 text-sm mt-1">{message}</p>
      </div>
      {onRetry && (
        <button onClick={onRetry} className="btn-secondary mt-2">Try again</button>
      )}
    </div>
  )
}

// ── Score badge ───────────────────────────────────────────────────
export function ScoreBadge({ score }) {
  if (score == null) return <span className="badge bg-slate-100 text-slate-500">Not assessed</span>
  if (score >= 70)   return <span className="badge badge-green">Ready · {Math.round(score)}%</span>
  if (score >= 40)   return <span className="badge badge-yellow">Developing · {Math.round(score)}%</span>
  return               <span className="badge badge-red">Not Ready · {Math.round(score)}%</span>
}

// ── Stat card ─────────────────────────────────────────────────────
export function StatCard({ icon: Icon, label, value, color, subtitle }) {
  return (
    <div className="card p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500 font-medium">{label}</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{value ?? '—'}</p>
          {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon size={20} />
        </div>
      </div>
    </div>
  )
}

// ── Page header ───────────────────────────────────────────────────
export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="page-header flex items-start justify-between mb-8">
      <div>
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}

// ── Confirmation modal ────────────────────────────────────────────
export function ConfirmModal({ isOpen, title, message, onConfirm, onCancel, danger = false }) {
  if (!isOpen) return null
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="card p-6 max-w-sm w-full animate-fade-up">
        <h3 className="font-bold text-slate-900 text-lg mb-2">{title}</h3>
        <p className="text-slate-500 text-sm mb-6">{message}</p>
        <div className="flex gap-3 justify-end">
          <button onClick={onCancel} className="btn-secondary">Cancel</button>
          <button onClick={onConfirm} className={danger ? 'btn-danger' : 'btn-primary'}>
            Confirm
          </button>
        </div>
      </div>
    </div>
  )
}
