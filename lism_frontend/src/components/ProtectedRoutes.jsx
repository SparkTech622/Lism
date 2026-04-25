import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../store/AuthContext'

// Shows a spinner while we check the stored token
function Spinner() {
  return (
    <div className="min-h-screen bg-[#090c12] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-[#1e2535] border-t-[#00e5c3] rounded-full animate-spin" />
        <p className="text-xs text-[#4a5568] font-mono">Authenticating…</p>
      </div>
    </div>
  )
}

// Wraps all routes that require a logged-in user
export function ProtectedRoute() {
  const { user, loading } = useAuth()
  if (loading) return <Spinner />
  if (!user)   return <Navigate to="/login" replace />
  return <Outlet />
}

// Wraps auth routes so logged-in users skip to dashboard
export function PublicRoute() {
  const { user, loading } = useAuth()
  if (loading) return <Spinner />
  if (user)    return <Navigate to="/" replace />
  return <Outlet />
}