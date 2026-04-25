import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../store/AuthContext'
import { Eye, EyeOff, FlaskConical, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react'

const ROLES = [
  { value: 'lab_technician', label: 'Lab Technician',  desc: 'Run tests, record results'       },
  { value: 'analyst',        label: 'Analyst',          desc: 'Review results, approve reports' },
  { value: 'manager',        label: 'Lab Manager',      desc: 'Full access, manage users'       },
]

function PasswordStrength({ password }) {
  const checks = [
    { label: '8+ characters',    ok: password.length >= 8         },
    { label: 'Uppercase letter', ok: /[A-Z]/.test(password)       },
    { label: 'Number',           ok: /[0-9]/.test(password)       },
    { label: 'Special char',     ok: /[^A-Za-z0-9]/.test(password)},
  ]
  const score = checks.filter(c => c.ok).length
  const bar   = ['bg-[#ff3d5a]','bg-[#f5a623]','bg-[#f5a623]','bg-[#00e5c3]','bg-[#00e5c3]'][score]
  if (!password) return null
  return (
    <div className="mt-2">
      <div className="flex gap-1 mb-2">
        {[0,1,2,3].map(i => (
          <div key={i} className={`h-0.5 flex-1 rounded-full transition-colors ${i < score ? bar : 'bg-[#1e2535]'}`} />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-1">
        {checks.map(c => (
          <div key={c.label} className="flex items-center gap-1.5">
            <div className={`w-1 h-1 rounded-full ${c.ok ? 'bg-[#00e5c3]' : 'bg-[#2d3748]'}`} />
            <span className={`text-[10px] ${c.ok ? 'text-[#8892a4]' : 'text-[#4a5568]'}`}>{c.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Register() {
  const { register } = useAuth()
  const nav = useNavigate()

  const [step,    setStep]    = useState(1)
  const [form,    setForm]    = useState({ name: '', email: '', employee_id: '', password: '', confirm: '', role: 'lab_technician' })
  const [showPw,  setShowPw]  = useState(false)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  const nextStep = e => {
    e.preventDefault()
    setError('')
    if (!form.name || !form.email || !form.employee_id) { setError('Please fill in all fields.'); return }
    if (!form.email.includes('@'))         { setError('Enter a valid email address.'); return }
    if (form.password.length < 8)          { setError('Password must be at least 8 characters.'); return }
    if (form.password !== form.confirm)    { setError('Passwords do not match.'); return }
    setStep(2)
  }

  const submit = async () => {
    setLoading(true)
    setError('')
    try {
      await register({
        name:        form.name,
        email:       form.email,
        employee_id: form.employee_id,
        password:    form.password,
        role:        form.role,
      })
      nav('/', { replace: true })
    } catch (err) {
      setError(err.message || 'Registration failed')
      setStep(1)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#090c12] flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="flex items-center gap-2.5 mb-10">
          <div className="w-8 h-8 bg-[#00e5c3] rounded-lg flex items-center justify-center">
            <FlaskConical size={16} className="text-[#090c12]" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#e8edf5]" style={{ fontFamily: 'Syne,sans-serif' }}>Micro-LIMS</p>
            <p className="text-[9px] uppercase tracking-widest text-[#4a5568]">Laboratory Information System</p>
          </div>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-3 mb-8">
          {[1, 2].map(s => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold transition-all ${step >= s ? 'bg-[#00e5c3] text-[#090c12]' : 'bg-[#1e2535] text-[#4a5568]'}`}>
                {step > s ? <CheckCircle2 size={13} /> : s}
              </div>
              <span className={`text-[11px] ${step >= s ? 'text-[#8892a4]' : 'text-[#4a5568]'}`}>
                {s === 1 ? 'Account info' : 'Select role'}
              </span>
              {s < 2 && <div className={`w-8 h-px ${step > s ? 'bg-[#00e5c3]' : 'bg-[#1e2535]'}`} />}
            </div>
          ))}
        </div>

        <div className="bg-[#131720] border border-[#1e2535] rounded-xl p-6">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-[#e8edf5]" style={{ fontFamily: 'Syne,sans-serif' }}>
              {step === 1 ? 'Create your account' : 'Select your role'}
            </h2>
            <p className="text-xs text-[#4a5568] mt-1">
              {step === 1 ? 'Enter your details to register as a lab user' : 'Choose the role that matches your position'}
            </p>
          </div>

          {error && (
            <div className="flex items-center gap-2 bg-[#ff3d5a]/10 border border-[#ff3d5a]/20 rounded-lg px-3 py-2.5 mb-5">
              <AlertCircle size={14} className="text-[#ff3d5a] flex-shrink-0" />
              <p className="text-xs text-[#ff3d5a]">{error}</p>
            </div>
          )}

          {/* Step 1 */}
          {step === 1 && (
            <form onSubmit={nextStep} className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-[#4a5568] mb-1.5">Full Name *</label>
                  <input type="text" placeholder="Jane Doe" value={form.name} onChange={set('name')}
                    className="w-full bg-[#0e1118] border border-[#1e2535] rounded-lg px-3 py-2 text-[#e8edf5] font-mono text-xs outline-none focus:border-[#00e5c3] transition-colors placeholder:text-[#2d3748]" />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-[#4a5568] mb-1.5">Employee ID *</label>
                  <input type="text" placeholder="EMP-0042" value={form.employee_id} onChange={set('employee_id')}
                    className="w-full bg-[#0e1118] border border-[#1e2535] rounded-lg px-3 py-2 text-[#e8edf5] font-mono text-xs outline-none focus:border-[#00e5c3] transition-colors placeholder:text-[#2d3748]" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-[#4a5568] mb-1.5">Work Email *</label>
                <input type="email" placeholder="analyst@lab.com" value={form.email} onChange={set('email')} autoComplete="email"
                  className="w-full bg-[#0e1118] border border-[#1e2535] rounded-lg px-3 py-2 text-[#e8edf5] font-mono text-xs outline-none focus:border-[#00e5c3] transition-colors placeholder:text-[#2d3748]" />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-[#4a5568] mb-1.5">Password *</label>
                <div className="relative">
                  <input type={showPw ? 'text' : 'password'} placeholder="••••••••" value={form.password} onChange={set('password')} autoComplete="new-password"
                    className="w-full bg-[#0e1118] border border-[#1e2535] rounded-lg px-3 py-2 pr-9 text-[#e8edf5] font-mono text-xs outline-none focus:border-[#00e5c3] transition-colors placeholder:text-[#2d3748]" />
                  <button type="button" onClick={() => setShowPw(v => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#4a5568] hover:text-[#8892a4] cursor-pointer">
                    {showPw ? <EyeOff size={13} /> : <Eye size={13} />}
                  </button>
                </div>
                <PasswordStrength password={form.password} />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-[#4a5568] mb-1.5">Confirm Password *</label>
                <input type="password" placeholder="••••••••" value={form.confirm} onChange={set('confirm')} autoComplete="new-password"
                  className="w-full bg-[#0e1118] border border-[#1e2535] rounded-lg px-3 py-2 text-[#e8edf5] font-mono text-xs outline-none focus:border-[#00e5c3] transition-colors placeholder:text-[#2d3748]" />
              </div>

              <button type="submit"
                className="w-full flex items-center justify-center gap-2 bg-[#00e5c3] text-[#090c12] font-bold py-2.5 rounded-lg text-sm mt-1 hover:bg-[#00b89e] hover:-translate-y-px transition-all cursor-pointer"
                style={{ fontFamily: 'Syne,sans-serif' }}>
                Continue <ArrowRight size={14} />
              </button>
            </form>
          )}

          {/* Step 2 */}
          {step === 2 && (
            <div className="flex flex-col gap-3">
              {ROLES.map(r => (
                <div key={r.value} onClick={() => setForm(f => ({ ...f, role: r.value }))}
                  className={`flex items-center gap-4 p-4 rounded-lg border cursor-pointer transition-all ${form.role === r.value ? 'border-[#00e5c3] bg-[#00e5c3]/8' : 'border-[#1e2535] hover:border-[#252d3d]'}`}>
                  <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${form.role === r.value ? 'border-[#00e5c3]' : 'border-[#4a5568]'}`}>
                    {form.role === r.value && <div className="w-2 h-2 rounded-full bg-[#00e5c3]" />}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#e8edf5]" style={{ fontFamily: 'Syne,sans-serif' }}>{r.label}</p>
                    <p className="text-[11px] text-[#4a5568] mt-0.5">{r.desc}</p>
                  </div>
                </div>
              ))}

              <div className="bg-[#0e1118] border border-[#1e2535] rounded-lg p-3 mt-1">
                <p className="text-[11px] text-[#4a5568] leading-relaxed">
                  ⓘ Your role can be changed by a Lab Manager. New accounts are active immediately.
                </p>
              </div>

              <div className="flex gap-3 mt-2">
                <button onClick={() => { setStep(1); setError('') }}
                  className="flex-1 py-2.5 rounded-lg border border-[#1e2535] text-xs text-[#8892a4] hover:bg-[#181d28] transition-all cursor-pointer">
                  Back
                </button>
                <button onClick={submit} disabled={loading}
                  className="flex-1 flex items-center justify-center gap-2 bg-[#00e5c3] text-[#090c12] font-bold py-2.5 rounded-lg text-sm hover:bg-[#00b89e] hover:-translate-y-px transition-all disabled:opacity-50 cursor-pointer"
                  style={{ fontFamily: 'Syne,sans-serif' }}>
                  {loading
                    ? <div className="w-4 h-4 border-2 border-[#090c12]/30 border-t-[#090c12] rounded-full animate-spin" />
                    : <> Create account <ArrowRight size={14} /> </>}
                </button>
              </div>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-[#4a5568] mt-5">
          Already have an account?{' '}
          <Link to="/login" className="text-[#00e5c3] hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  )
}