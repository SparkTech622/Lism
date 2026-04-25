import { createContext, useContext, useState, useEffect } from 'react'
import { authAPI } from '../api/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null)
  const [token,   setToken]   = useState(() => localStorage.getItem('lims_token'))
  const [loading, setLoading] = useState(true)

  // Rehydrate from localStorage on first render
  useEffect(() => {
    const storedToken = localStorage.getItem('lims_token')
    const storedUser  = localStorage.getItem('lims_user')
    if (storedToken && storedUser) {
      try {
        setToken(storedToken)
        setUser(JSON.parse(storedUser))
      } catch {
        localStorage.removeItem('lims_token')
        localStorage.removeItem('lims_user')
      }
    }
    setLoading(false)
  }, [])

  // ── login ─────────────────────────────────────────────────────────────────
  const login = async (email, password) => {
    const data = await authAPI.login(email, password)  // throws on error
    _persist(data)
    return data.user
  }

  // ── register ──────────────────────────────────────────────────────────────
  const register = async (payload) => {
    const data = await authAPI.register(payload)       // throws on error
    _persist(data)
    return data.user
  }

  // ── logout ────────────────────────────────────────────────────────────────
  const logout = () => {
    localStorage.removeItem('lims_token')
    localStorage.removeItem('lims_user')
    setToken(null)
    setUser(null)
  }

  // ── internal helper ───────────────────────────────────────────────────────
  const _persist = ({ token: t, user: u }) => {
    localStorage.setItem('lims_token', t)
    localStorage.setItem('lims_user',  JSON.stringify(u))
    setToken(t)
    setUser(u)
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)