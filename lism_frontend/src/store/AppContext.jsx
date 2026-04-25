import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { samplesAPI, methodsAPI, reagentsAPI, productsAPI, companyAPI } from '../api/api'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [samples,  setSamples]  = useState([])
  const [methods,  setMethods]  = useState([])
  const [reagents, setReagents] = useState([])
  const [products, setProducts] = useState([])
  const [company,  setCompanyState] = useState({
    name: 'Qualab Technologies',
    tagline: 'Quality Analytics Division',
    primaryColor: '#00e5c3',
    logo: 'QL',
  })
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  // ── Bootstrap: fetch all data from backend ────────────────────────────────
  const fetchAll = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [s, m, r, p, c] = await Promise.all([
        samplesAPI.getAll(),
        methodsAPI.getAll(),
        reagentsAPI.getAll(),
        productsAPI.getAll(),
        companyAPI.get(),
      ])
      setSamples(s  ?? [])
      setMethods(m  ?? [])
      setReagents(r ?? [])
      setProducts(p ?? [])
      setCompanyState(c ?? company)
    } catch (err) {
      // If the token is missing/expired the api layer already redirects.
      // For any other error, surface it so the UI can show a message.
      setError(err.message)
      console.error('[AppContext] fetchAll failed:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  // ── Samples ───────────────────────────────────────────────────────────────
  const addSample = async (body) => {
    const created = await samplesAPI.create(body)
    setSamples(prev => [created, ...prev])
    return created
  }

  const updateSample = async (id, body) => {
    const updated = await samplesAPI.update(id, body)
    setSamples(prev => prev.map(s => s.id === id ? updated : s))
    return updated
  }

  const deleteSample = async (id) => {
    await samplesAPI.delete(id)
    setSamples(prev => prev.filter(s => s.id !== id))
  }

  // ── Methods ───────────────────────────────────────────────────────────────
  const addMethod = async (body) => {
    const created = await methodsAPI.create(body)
    setMethods(prev => [...prev, created])
    return created
  }

  const updateMethod = async (id, body) => {
    const updated = await methodsAPI.update(id, body)
    setMethods(prev => prev.map(m => m.id === id ? updated : m))
    return updated
  }

  const deleteMethod = async (id) => {
    await methodsAPI.delete(id)
    setMethods(prev => prev.filter(m => m.id !== id))
  }

  // ── Reagents ──────────────────────────────────────────────────────────────
  const addReagent = async (body) => {
    const created = await reagentsAPI.create(body)
    setReagents(prev => [...prev, created])
    return created
  }

  const updateReagent = async (id, body) => {
    const updated = await reagentsAPI.update(id, body)
    setReagents(prev => prev.map(r => r.id === id ? updated : r))
    return updated
  }

  const deleteReagent = async (id) => {
    await reagentsAPI.delete(id)
    setReagents(prev => prev.filter(r => r.id !== id))
  }

  // ── Company branding ──────────────────────────────────────────────────────
  const setCompany = async (body) => {
    const updated = await companyAPI.update(body)
    setCompanyState(updated)
    return updated
  }

  return (
    <AppContext.Provider value={{
      // data
      samples, methods, reagents, products, company,
      // state
      loading, error,
      // actions
      addSample,   updateSample,   deleteSample,
      addMethod,   updateMethod,   deleteMethod,
      addReagent,  updateReagent,  deleteReagent,
      setCompany,
      // manual refetch
      refetch: fetchAll,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => useContext(AppContext)