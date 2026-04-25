import { useApp } from '../store/AppContext'
import { Badge, Btn, Card, StatCard } from '../components/ui'

export default function Reagents() {
  const { reagents } = useApp()
  const lowStock  = reagents.filter(r => r.current <= r.min)
  const expiring  = reagents.filter(r => new Date(r.expiry) < new Date(Date.now() + 90 * 86400e3))

  return (
    <div className="page-enter">
      <div className="flex items-start justify-between mb-7">
        <div>
          <h1 className="text-2xl font-bold text-[#e8edf5]" style={{ fontFamily: 'Syne, sans-serif' }}>Reagents &amp; Stock</h1>
          <p className="text-[11px] text-[#7c8aaa] mt-1">Inventory tracking · Expiry monitoring · Auto-alerts</p>
        </div>
        <div className="flex gap-2">
          <Btn>Print Inventory</Btn>
          <Btn variant="primary">+ Add Reagent</Btn>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        <StatCard label="Total Reagents"  value={reagents.length}    accent="green" />
        <StatCard label="Below Minimum"   value={lowStock.length}   delta="Needs restocking"     accent="red"   />
        <StatCard label="Expiring ≤90 days" value={expiring.length} delta="Check before use"     accent="amber" />
      </div>

      <Card>
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#1e2535]">
          <p className="text-sm font-semibold text-[#e8edf5]" style={{ fontFamily: 'Syne, sans-serif' }}>Reagent Inventory</p>
          <div className="flex items-center gap-2 bg-[#0e1118] border border-[#1e2535] rounded-md px-2.5 py-1.5">
            <svg className="w-3 h-3 text-[#7c8aaa]" fill="none" viewBox="0 0 13 13"><circle cx="5.5" cy="5.5" r="4" stroke="currentColor" strokeWidth="1.2"/><line x1="8.5" y1="8.5" x2="11.5" y2="11.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>
            <input className="bg-transparent outline-none text-[#e8edf5] font-mono text-xs w-40 placeholder:text-[#7c8aaa]" placeholder="Search reagents…" />
          </div>
        </div>
        <table className="w-full">
          <thead>
            <tr>
              {['Name', 'CAS No.', 'Stock Level', 'Unit', 'Location', 'Expiry', 'Status'].map(h => (
                <th key={h} className="text-left px-4 py-2.5 text-[10px] uppercase tracking-widest text-[#7c8aaa] border-b border-[#1e2535] bg-[#0e1118]">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {reagents.map(r => {
              const pct = Math.round((r.current / r.max) * 100)
              const isLow = r.current <= r.min
              const isExpiring = new Date(r.expiry) < new Date(Date.now() + 90 * 86400e3)
              const barColor = isLow ? '#ff3d5a' : pct < 50 ? '#f5a623' : '#00e5c3'
              return (
                <tr key={r.id} className="hover:bg-[#00e5c3]/5 cursor-pointer transition-colors">
                  <td className="px-4 py-3 text-xs font-medium border-b border-[#1e2535]">{r.name}</td>
                  <td className="px-4 py-3 text-xs font-mono text-[#b0b8cc] border-b border-[#1e2535]">{r.cas}</td>
                  <td className="px-4 py-3 border-b border-[#1e2535]">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-1.5 bg-[#0e1118] rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: barColor }} />
                      </div>
                      <span className="text-[11px] font-mono text-[#b0b8cc]">{r.current}/{r.max}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs font-mono text-[#b0b8cc] border-b border-[#1e2535]">{r.unit}</td>
                  <td className="px-4 py-3 text-xs font-mono text-[#b0b8cc] border-b border-[#1e2535]">{r.location}</td>
                  <td className="px-4 py-3 text-xs font-mono border-b border-[#1e2535]" style={{ color: isExpiring ? '#f5a623' : '#b0b8cc' }}>{r.expiry}</td>
                  <td className="px-4 py-3 border-b border-[#1e2535]">
                    {isLow ? <Badge status="fail" label="Low stock" /> : isExpiring ? <Badge status="inprogress" label="Expiring" /> : <Badge status="pass" label="OK" />}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </Card>
    </div>
  )
}