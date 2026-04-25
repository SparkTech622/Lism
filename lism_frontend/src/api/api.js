// ─────────────────────────────────────────────────────────────────────────────
// Base request helper
// Reads the JWT from localStorage and attaches it to every request.
// On 401 it removes the stored token so the user gets redirected to /login.
// ─────────────────────────────────────────────────────────────────────────────

const BASE = '/api'

async function request(path, options = {}) {
  const token = localStorage.getItem('lims_token')

  const res = await fetch(`${BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  })

  // Session expired — clear storage so ProtectedRoute redirects to /login
  if (res.status === 401) {
    localStorage.removeItem('lims_token')
    localStorage.removeItem('lims_user')
    window.location.href = '/login'
    throw new Error('Session expired. Please log in again.')
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: `HTTP ${res.status}` }))
    throw new Error(body.message || `HTTP ${res.status}`)
  }

  // 204 No Content — no body to parse
  if (res.status === 204) return null
  return res.json()
}

// ─────────────────────────────────────────────────────────────────────────────
// Auth  (public — no token needed)
// ─────────────────────────────────────────────────────────────────────────────

export const authAPI = {
  /**
   * POST /api/auth/login
   * body: { email, password }
   * returns: { token, user }
   */
  login: (email, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  /**
   * POST /api/auth/register
   * body: { name, email, employee_id, password, role? }
   * returns: { token, user }
   */
  register: (payload) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
}

// ─────────────────────────────────────────────────────────────────────────────
// Samples
// Backend fields: { id, code, batch, product, status, tests, passed, received }
// ─────────────────────────────────────────────────────────────────────────────

export const samplesAPI = {
  getAll:   ()          => request('/samples'),
  getById:  (id)        => request(`/samples/${id}`),

  /** body: { code, batch, product, status? } */
  create:   (body)      => request('/samples', { method: 'POST', body: JSON.stringify(body) }),

  /** body: full Sample object */
  update:   (id, body)  => request(`/samples/${id}`, { method: 'PUT',    body: JSON.stringify(body) }),
  delete:   (id)        => request(`/samples/${id}`, { method: 'DELETE' }),
}

// ─────────────────────────────────────────────────────────────────────────────
// Methods
// Backend fields: { id, code, name, category, params: [{ name, unit, min?, max?, type }] }
// ─────────────────────────────────────────────────────────────────────────────

export const methodsAPI = {
  getAll:  ()         => request('/methods'),
  getById: (id)       => request(`/methods/${id}`),

  /** body: { code, name, category, params } */
  create:  (body)     => request('/methods', { method: 'POST', body: JSON.stringify(body) }),
  update:  (id, body) => request(`/methods/${id}`, { method: 'PUT',    body: JSON.stringify(body) }),
  delete:  (id)       => request(`/methods/${id}`, { method: 'DELETE' }),
}

// ─────────────────────────────────────────────────────────────────────────────
// Reagents
// Backend fields: { id, name, cas, unit, current, max, min, expiry, location }
// ─────────────────────────────────────────────────────────────────────────────

export const reagentsAPI = {
  getAll:  ()         => request('/reagents'),
  getById: (id)       => request(`/reagents/${id}`),

  /** body: { name, cas, unit, current, max, min, expiry, location } */
  create:  (body)     => request('/reagents', { method: 'POST', body: JSON.stringify(body) }),
  update:  (id, body) => request(`/reagents/${id}`, { method: 'PUT',    body: JSON.stringify(body) }),
  delete:  (id)       => request(`/reagents/${id}`, { method: 'DELETE' }),
}

// ─────────────────────────────────────────────────────────────────────────────
// Products  (read-only from frontend)
// Backend fields: { id, name, icon, color, count, methods, description }
// ─────────────────────────────────────────────────────────────────────────────

export const productsAPI = {
  getAll: () => request('/products'),
}

// ─────────────────────────────────────────────────────────────────────────────
// Company branding
// Backend fields: { name, tagline, primaryColor, logo }
// ─────────────────────────────────────────────────────────────────────────────

export const companyAPI = {
  get:    ()     => request('/company'),

  /** body: { name?, tagline?, primaryColor?, logo? } */
  update: (body) => request('/company', { method: 'PUT', body: JSON.stringify(body) }),
}