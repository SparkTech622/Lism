import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider, useAuth } from './store/AuthContext'
import { AppProvider } from './store/AppContext'
import Layout from './components/Layout'

// Auth pages
import Login    from './pages/auth/Login'
import Register from './pages/auth/Register'

// App pages
import Dashboard from './pages/Dashboard'
import Samples   from './pages/Samples'
//import { Products } from './pages/Products'
import Methods   from './pages/Methods'
import Reagents  from './pages/Reagents'
import Reports   from './pages/Reports'
import Settings  from './pages/Settings'

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
})

// ── Spinner shown while checking stored token ─────────────────────────────────
function LoadingScreen() {
  return (
    <div className="min-h-screen bg-[#090c12] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-[#1e2535] border-t-[#00e5c3] rounded-full animate-spin" />
        <p className="text-xs text-[#4a5568] font-mono">Authenticating…</p>
      </div>
    </div>
  )
}

// ── Guards ────────────────────────────────────────────────────────────────────

/** Redirect to /login if not logged in */
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <LoadingScreen />
  if (!user)   return <Navigate to="/login" replace />
  return children
}

/** Redirect to / if already logged in */
function PublicRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <LoadingScreen />
  if (user)    return <Navigate to="/" replace />
  return children
}

// ── Router ────────────────────────────────────────────────────────────────────
function AppRoutes() {
  return (
    <Routes>
      {/* Public: only accessible when NOT logged in */}
      <Route path="/login"    element={<PublicRoute><Login /></PublicRoute>}    />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

      {/* Protected: require login, all sit inside the Layout shell */}
      <Route path="/" element={
        <ProtectedRoute>
          <AppProvider>   {/* loads API data only after auth confirmed */}
            <Layout />
          </AppProvider>
        </ProtectedRoute>
      }>
        <Route index            element={<Dashboard />} />
        <Route path="samples"   element={<Samples />}   />
        {/* <Route path="products"  element={<Products/>}  /> */}
        <Route path="methods"   element={<Methods />}   />
        <Route path="reagents"  element={<Reagents />}  />
        <Route path="reports"   element={<Reports />}   />
        <Route path="settings"  element={<Settings />}  />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  )
}