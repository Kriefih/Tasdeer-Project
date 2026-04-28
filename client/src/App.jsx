import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'

// Layout
import AppLayout from './components/layout/AppLayout'

// Pages
import LoginPage          from './pages/auth/LoginPage'
import DashboardPage      from './pages/admin/DashboardPage'
import UsersPage          from './pages/admin/UsersPage'
import CompaniesPage      from './pages/company/CompaniesPage'
import CompanyFormPage    from './pages/company/CompanyFormPage'
import CompanyDetailPage  from './pages/company/CompanyDetailPage'
import AssessmentPage     from './pages/assessment/AssessmentPage'
import ResultsPage        from './pages/results/ResultsPage'
import NotFoundPage       from './pages/NotFoundPage'

// Protected route wrapper
function ProtectedRoute({ children }) {
  const token = useAuthStore(s => s.token)
  if (!token) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<LoginPage />} />

        {/* Protected — all inside the app shell */}
        <Route path="/" element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }>
          <Route index                           element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard"                element={<DashboardPage />} />
          <Route path="users"                    element={<UsersPage />} />
          <Route path="companies"                element={<CompaniesPage />} />
          <Route path="companies/new"            element={<CompanyFormPage />} />
          <Route path="companies/:id"            element={<CompanyDetailPage />} />
          <Route path="companies/:id/edit"       element={<CompanyFormPage />} />
          <Route path="companies/:id/assess"     element={<AssessmentPage />} />
          <Route path="assessments/:id/results"  element={<ResultsPage />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}
