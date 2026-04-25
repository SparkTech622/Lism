// ── Badge ─────────────────────────────────────────────────────────────────────
const badgeMap = {
  completed:  'bg-[#00e5c3]/10 text-[#00e5c3] border border-[#00e5c3]/20',
  done:       'bg-[#00e5c3]/10 text-[#00e5c3] border border-[#00e5c3]/20',
  pass:       'bg-[#00e5c3]/10 text-[#00e5c3] border border-[#00e5c3]/20',
  rejected:   'bg-[#ff3d5a]/10 text-[#ff3d5a] border border-[#ff3d5a]/20',
  failed:     'bg-[#ff3d5a]/10 text-[#ff3d5a] border border-[#ff3d5a]/20',
  fail:       'bg-[#ff3d5a]/10 text-[#ff3d5a] border border-[#ff3d5a]/20',
  inprogress: 'bg-[#f5a623]/10 text-[#f5a623] border border-[#f5a623]/20',
  running:    'bg-[#f5a623]/10 text-[#f5a623] border border-[#f5a623]/20',
  pending:    'bg-[#7c8aaa]/20 text-[#b0b8cc] border border-[#252d3d]',
  queued:     'bg-[#7c8aaa]/20 text-[#b0b8cc] border border-[#252d3d]',
  info:       'bg-[#4d9fff]/10 text-[#4d9fff] border border-[#4d9fff]/20',
  numeric:    'bg-[#4d9fff]/10 text-[#4d9fff] border border-[#4d9fff]/20',
  pass_fail:  'bg-[#f5a623]/10 text-[#f5a623] border border-[#f5a623]/20',
  text:       'bg-[#7c8aaa]/20 text-[#b0b8cc] border border-[#252d3d]',
}

const dotMap = {
  completed: 'bg-[#00e5c3]', done: 'bg-[#00e5c3]', pass: 'bg-[#00e5c3]',
  rejected: 'bg-[#ff3d5a]', failed: 'bg-[#ff3d5a]', fail: 'bg-[#ff3d5a]',
  inprogress: 'bg-[#f5a623]', running: 'bg-[#f5a623]',
  pending: 'bg-[#7c8aaa]', queued: 'bg-[#7c8aaa]',
  info: 'bg-[#4d9fff]', numeric: 'bg-[#4d9fff]',
  pass_fail: 'bg-[#f5a623]', text: 'bg-[#7c8aaa]',
}

export function Badge({ status, label, noDot = false }) {
  const key = status?.toLowerCase().replace(/\s/g, '')
  const cls = badgeMap[key] || 'bg-[#7c8aaa]/20 text-[#b0b8cc] border border-[#252d3d]'
  const dot = dotMap[key] || 'bg-[#7c8aaa]'
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium tracking-wide uppercase ${cls}`}>
      {!noDot && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dot}`} />}
      {label ?? status}
    </span>
  )
}

// ── Button ────────────────────────────────────────────────────────────────────
const btnVariants = {
  primary: 'bg-[#00e5c3] text-[#090c12] hover:bg-[#00b89e] hover:-translate-y-px',
  ghost:   'bg-transparent text-[#b0b8cc] border border-[#252d3d] hover:bg-[#181d28] hover:text-[#e8edf5]',
  danger:  'bg-[#ff3d5a]/10 text-[#ff3d5a] border border-[#ff3d5a]/20 hover:bg-[#ff3d5a]/20',
}

export function Btn({ variant = 'ghost', size = 'md', children, className = '', ...props }) {
  const base = 'inline-flex items-center gap-1.5 rounded-md font-mono font-medium transition-all duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed'
  const sizes = { sm: 'px-2.5 py-1 text-[11px]', md: 'px-3.5 py-[7px] text-xs', lg: 'px-5 py-2 text-sm' }
  return (
    <button className={`${base} ${btnVariants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  )
}

// ── Card ──────────────────────────────────────────────────────────────────────
export function Card({ children, className = '', onClick }) {
  return (
    <div
      onClick={onClick}
      className={`bg-[#131720] border border-[#1e2535] rounded-lg ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {children}
    </div>
  )
}

// ── StatCard ──────────────────────────────────────────────────────────────────
const accentMap = { green: '#00e5c3', red: '#ff3d5a', amber: '#f5a623', blue: '#4d9fff' }

export function StatCard({ label, value, delta, accent = 'green', onClick }) {
  const color = accentMap[accent]
  return (
    <div
      onClick={onClick}
      className="bg-[#131720] border border-[#1e2535] rounded-lg p-4 relative overflow-hidden cursor-pointer hover:border-[#252d3d] transition-colors"
      style={{ '--tw-accent': color }}
    >
      <div className="absolute top-0 left-0 right-0 h-0.5" style={{ background: color }} />
      <p className="text-[10px] uppercase tracking-widest text-[#7c8aaa] mb-2">{label}</p>
      <p className="font-display text-3xl font-bold leading-none" style={{ color, fontFamily: 'Syne, sans-serif' }}>{value}</p>
      {delta && <p className="text-[10px] text-[#7c8aaa] mt-1.5">{delta}</p>}
    </div>
  )
}

// ── Modal ─────────────────────────────────────────────────────────────────────
export function Modal({ title, onClose, children, wide = false }) {
  return (
    <div
      className="fixed inset-0 bg-[#090c12]/85 backdrop-blur-sm flex items-center justify-center z-50"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className={`bg-[#131720] border border-[#252d3d] rounded-xl p-6 ${wide ? 'w-[680px]' : 'w-[520px]'} max-w-[95vw] max-h-[90vh] overflow-y-auto`}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display text-base font-bold text-[#e8edf5]" style={{ fontFamily: 'Syne, sans-serif' }}>{title}</h2>
          <button onClick={onClose} className="text-[#7c8aaa] hover:text-[#e8edf5] transition-colors text-lg leading-none cursor-pointer">×</button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function ModalActions({ children }) {
  return <div className="flex justify-end gap-2 mt-5 pt-4 border-t border-[#1e2535]">{children}</div>
}

// ── Form elements ─────────────────────────────────────────────────────────────
export function FormGroup({ label, children }) {
  return (
    <div className="mb-3.5">
      <label className="block text-[10px] uppercase tracking-widest text-[#7c8aaa] mb-1.5">{label}</label>
      {children}
    </div>
  )
}

const inputCls = 'w-full bg-[#0e1118] border border-[#1e2535] rounded-md px-3 py-2 text-[#e8edf5] font-mono text-xs outline-none focus:border-[#00e5c3] transition-colors placeholder:text-[#7c8aaa]'

export function Input(props) { return <input className={inputCls} {...props} /> }
export function Select({ children, ...props }) { return <select className={`${inputCls} cursor-pointer`} {...props}>{children}</select> }
export function Textarea(props) { return <textarea className={`${inputCls} resize-y min-h-[80px]`} {...props} /> }

// ── Section header ────────────────────────────────────────────────────────────
export function SectionTitle({ children }) {
  return (
    <p className="text-[10px] uppercase tracking-widest text-[#7c8aaa] mb-2 pb-1 border-b border-[#1e2535]">
      {children}
    </p>
  )
}

// ── Progress bar ──────────────────────────────────────────────────────────────
export function ProgressBar({ value, max, color = '#00e5c3', className = '' }) {
  const pct = max ? Math.round((value / max) * 100) : 0
  const barColor = pct <= 20 ? '#ff3d5a' : pct <= 50 ? '#f5a623' : color
  return (
    <div className={`bg-[#0e1118] rounded-full overflow-hidden ${className}`} style={{ height: 4 }}>
      <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: barColor }} />
    </div>
  )
}

// ── Empty state ───────────────────────────────────────────────────────────────
export function Empty({ icon = '🔬', message = 'No data yet.' }) {
  return (
    <div className="text-center py-12 text-[#7c8aaa]">
      <div className="text-3xl mb-3 opacity-40">{icon}</div>
      <p className="text-xs">{message}</p>
    </div>
  )
}