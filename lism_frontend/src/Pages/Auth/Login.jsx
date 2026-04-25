import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../store/AuthContext'
import { Eye, EyeOff, FlaskConical, ArrowRight, AlertCircle } from 'lucide-react'

export default function Login() {
  const { login } = useAuth()
  const nav = useNavigate()

  const [form,    setForm]    = useState({ email: '', password: '' })
  const [showPw,  setShowPw]  = useState(false)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  const submit = async e => {
    e.preventDefault()
    if (!form.email || !form.password) { setError('Please fill in all fields.'); return }
    setLoading(true)
    setError('')
    try {
      await login(form.email, form.password)
      nav('/', { replace: true })
    } catch (err) {
      setError(err.message || 'Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#090c12] flex">

      {/* ── Left panel — branding ─────────────────────────────────────────── */}
      <div className="hidden lg:flex w-1/2 flex-col justify-between p-12 relative overflow-hidden border-r border-[#1e2535]">
        {/* Grid BG */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: 'linear-gradient(#00e5c3 1px,transparent 1px),linear-gradient(90deg,#00e5c3 1px,transparent 1px)', backgroundSize: '48px 48px' }} />
        {/* Glow */}
        <div className="absolute top-1/3 left-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl"
          style={{ background: 'radial-gradient(circle,#00e5c3,transparent)' }} />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3 mb-16">
          <div className="w-9 h-9 bg-[#00e5c3] rounded-lg flex items-center justify-center">
            <FlaskConical size={18} className="text-[#090c12]" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#e8edf5]" style={{ fontFamily: 'Syne,sans-serif' }}>Micro-LIMS</p>
            <p className="text-[9px] uppercase tracking-widest text-[#4a5568]">Laboratory Information System</p>
          </div>
        </div>

        {/* Hero text */}
        <div className="relative z-10">
          <h1 className="text-4xl font-bold text-[#e8edf5] leading-tight mb-4" style={{ fontFamily: 'Syne,sans-serif' }}>
            Precision tracking<br />
            <span style={{ color: '#00e5c3' }}>for the modern lab.</span>
          </h1>
          <p className="text-sm text-[#4a5568] leading-relaxed max-w-sm">
            Manage samples, track reagents, run analysis methods with auto PASS/FAIL
            evaluation, and generate branded COA reports — all in one place.
          </p>
        </div>

        {/* Feature pills */}
        <div className="relative z-10 flex flex-col gap-3">
          {[
            { icon: '⚗️', text: 'Sample registration & tracking'            },
            { icon: '📋', text: 'Method libraries with acceptance limits'     },
            { icon: '📦', text: 'Reagent stock & expiry monitoring'           },
            { icon: '📄', text: 'Branded Certificate of Analysis reports'     },
          ].map((f, i) => (
            <div key={i} className="flex items-center gap-3 bg-[#131720] border border-[#1e2535] rounded-lg px-4 py-2.5">
              <span className="text-base">{f.icon}</span>
              <span className="text-xs text-[#8892a4]">{f.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Right panel — form ────────────────────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">

          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-10 lg:hidden">
            <div className="w-8 h-8 bg-[#00e5c3] rounded-lg flex items-center justify-center">
              <FlaskConical size={16} className="text-[#090c12]" />
            </div>
            <p className="text-sm font-bold text-[#e8edf5]" style={{ fontFamily: 'Syne,sans-serif' }}>Micro-LIMS</p>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-[#e8edf5] mb-1" style={{ fontFamily: 'Syne,sans-serif' }}>Welcome back</h2>
            <p className="text-xs text-[#4a5568]">Sign in to your lab account</p>
          </div>

          {error && (
            <div className="flex items-center gap-2 bg-[#ff3d5a]/10 border border-[#ff3d5a]/20 rounded-lg px-3 py-2.5 mb-5">
              <AlertCircle size={14} className="text-[#ff3d5a] flex-shrink-0" />
              <p className="text-xs text-[#ff3d5a]">{error}</p>
            </div>
          )}

          <form onSubmit={submit} className="flex flex-col gap-4">
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-[#4a5568] mb-1.5">Email address</label>
              <input
                type="email" placeholder="analyst@lab.com"
                value={form.email} onChange={set('email')} autoComplete="email"
                className="w-full bg-[#0e1118] border border-[#1e2535] rounded-lg px-3.5 py-2.5 text-[#e8edf5] font-mono text-sm outline-none focus:border-[#00e5c3] transition-colors placeholder:text-[#2d3748]"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-widest text-[#4a5568] mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'} placeholder="••••••••"
                  value={form.password} onChange={set('password')} autoComplete="current-password"
                  className="w-full bg-[#0e1118] border border-[#1e2535] rounded-lg px-3.5 py-2.5 pr-10 text-[#e8edf5] font-mono text-sm outline-none focus:border-[#00e5c3] transition-colors placeholder:text-[#2d3748]"
                />
                <button type="button" onClick={() => setShowPw(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4a5568] hover:text-[#8892a4] transition-colors cursor-pointer">
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-[#00e5c3] text-[#090c12] font-bold py-2.5 rounded-lg text-sm transition-all hover:bg-[#00b89e] hover:-translate-y-px disabled:opacity-50 disabled:cursor-not-allowed mt-1 cursor-pointer"
              style={{ fontFamily: 'Syne,sans-serif' }}>
              {loading
                ? <div className="w-4 h-4 border-2 border-[#090c12]/30 border-t-[#090c12] rounded-full animate-spin" />
                : <> Sign in <ArrowRight size={15} /> </>}
            </button>
          </form>

          <p className="text-center text-xs text-[#4a5568] mt-6">
            New lab technician?{' '}
            <Link to="/register" className="text-[#00e5c3] hover:underline">Create an account</Link>
          </p>

          {/* Demo hint */}
          <div className="mt-8 bg-[#131720] border border-[#1e2535] rounded-lg p-3">
            <p className="text-[10px] uppercase tracking-widest text-[#4a5568] mb-1.5">Demo credentials</p>
            <p className="text-xs font-mono text-[#8892a4]">admin@lab.com / Admin123!</p>
          </div>
        </div>
      </div>
    </div>
  )
}