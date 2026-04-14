import api from './axios'

// ── Auth ──────────────────────────────────────────────
export const authAPI = {
  login:   (data) => api.post('/auth/login', data),
  me:      ()     => api.get('/auth/me'),
}

// ── Companies ─────────────────────────────────────────
export const companiesAPI = {
  getAll:  ()       => api.get('/companies'),
  getOne:  (id)     => api.get(`/companies/${id}`),
  create:  (data)   => api.post('/companies', data),
  update:  (id, data) => api.put(`/companies/${id}`, data),
  delete:  (id)     => api.delete(`/companies/${id}`),
}

// ── Assessments ───────────────────────────────────────
export const assessmentsAPI = {
  start:       (companyId)       => api.post('/assessments', { companyId }),
  getOne:      (id)              => api.get(`/assessments/${id}`),
  saveResponse:(id, data)        => api.post(`/assessments/${id}/responses`, data),
  submit:      (id)              => api.post(`/assessments/${id}/submit`),
  getResults:  (id)              => api.get(`/assessments/${id}/results`),
  getReport:   (id)              => api.get(`/assessments/${id}/report`, { responseType: 'blob' }),
}

// ── Questions (config) ────────────────────────────────
export const questionsAPI = {
  getPillars: ()          => api.get('/questions/pillars'),
  getBySector:(sector)    => api.get(`/questions/sector/${sector}`),
}

// ── Dashboard ─────────────────────────────────────────
export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
}
