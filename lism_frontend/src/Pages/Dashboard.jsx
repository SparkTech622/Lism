import { useApp } from '../store/AppContext'
import { Card, StatCard, Badge } from '../components/ui'
import { TrendingUp, AlertTriangle, Clock } from 'lucide-react'

export default function Dashboard() {
  const { samples, methods, reagents, products, company } = useApp()

  // Calculate statistics
  const completedSamples = samples.filter(s => s.status === 'completed').length
  const inProgressSamples = samples.filter(s => s.status === 'inprogress').length
  const pendingSamples = samples.filter(s => s.status === 'pending').length
  const rejectedSamples = samples.filter(s => s.status === 'rejected').length

  const lowStockReagents = reagents.filter(r => r.current <= r.min).length
  const expiringReagents = reagents.filter(r => new Date(r.expiry) < new Date(Date.now() + 90 * 86400e3)).length

  // Recent samples
  const recentSamples = [...samples].sort((a, b) => new Date(b.received) - new Date(a.received)).slice(0, 5)

  // Recent methods
  const recentMethods = methods.slice(0, 4)

  return (
    <div className="page-enter">
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-[#e8edf5]" style={{ fontFamily: 'Syne, sans-serif' }}>
          {company.name}
        </h1>
        <p className="text-[11px] text-[#7c8aaa] mt-1">{company.tagline}</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        <StatCard
          label="Total Samples"
          value={samples.length}
          delta={`${completedSamples} completed`}
          accent="blue"
        />
        <StatCard
          label="In Progress"
          value={inProgressSamples}
          delta={`${pendingSamples} pending`}
          accent="amber"
        />
        <StatCard
          label="Test Methods"
          value={methods.length}
          delta="Available for use"
          accent="green"
        />
        <StatCard
          label="Reagent Alerts"
          value={lowStockReagents + expiringReagents}
          delta="Require attention"
          accent="red"
        />
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-2 gap-6">
        {/* Recent Samples */}
        <Card className="flex flex-col">
          <div className="px-4 py-3 border-b border-[#1e2535] flex items-center justify-between">
            <p className="text-sm font-semibold text-[#e8edf5]" style={{ fontFamily: 'Syne, sans-serif' }}>
              Recent Samples
            </p>
            <span className="text-[11px] text-[#7c8aaa]">{samples.length} total</span>
          </div>
          <div className="flex-1 overflow-y-auto">
            {recentSamples.length === 0 ? (
              <div className="p-4 text-center text-[#7c8aaa] text-xs">No samples registered</div>
            ) : (
              <table className="w-full text-xs">
                <tbody>
                  {recentSamples.map(s => (
                    <tr key={s.id} className="hover:bg-[#00e5c3]/5 transition-colors border-b border-[#1e2535] last:border-0">
                      <td className="px-4 py-2 text-[#00e5c3] font-mono">{s.code}</td>
                      <td className="px-4 py-2 text-[#b0b8cc]">{s.product}</td>
                      <td className="px-4 py-2">
                        <Badge status={s.status} noDot />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </Card>

        {/* Reagent Status */}
        <Card className="flex flex-col">
          <div className="px-4 py-3 border-b border-[#1e2535] flex items-center justify-between">
            <p className="text-sm font-semibold text-[#e8edf5]" style={{ fontFamily: 'Syne, sans-serif' }}>
              Reagent Status
            </p>
            <AlertTriangle size={14} className="text-[#ff3d5a]" />
          </div>
          <div className="p-4 space-y-3">
            {lowStockReagents > 0 && (
              <div className="bg-[#ff3d5a]/10 border border-[#ff3d5a]/20 rounded p-2.5 text-xs">
                <p className="text-[#ff3d5a] font-medium flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-[#ff3d5a] rounded-full" />
                  {lowStockReagents} reagent(s) below minimum
                </p>
              </div>
            )}
            {expiringReagents > 0 && (
              <div className="bg-[#f5a623]/10 border border-[#f5a623]/20 rounded p-2.5 text-xs">
                <p className="text-[#f5a623] font-medium flex items-center gap-1.5">
                  <Clock size={12} />
                  {expiringReagents} reagent(s) expiring within 90 days
                </p>
              </div>
            )}
            {lowStockReagents === 0 && expiringReagents === 0 && (
              <div className="bg-[#00e5c3]/10 border border-[#00e5c3]/20 rounded p-2.5 text-xs">
                <p className="text-[#00e5c3] font-medium flex items-center gap-1.5">
                  <TrendingUp size={12} />
                  All reagents in good condition
                </p>
              </div>
            )}
          </div>
        </Card>

        {/* Available Methods */}
        <Card className="flex flex-col">
          <div className="px-4 py-3 border-b border-[#1e2535]">
            <p className="text-sm font-semibold text-[#e8edf5]" style={{ fontFamily: 'Syne, sans-serif' }}>
              Available Methods
            </p>
          </div>
          <div className="flex-1 overflow-y-auto">
            {recentMethods.length === 0 ? (
              <div className="p-4 text-center text-[#7c8aaa] text-xs">No methods available</div>
            ) : (
              <table className="w-full text-xs">
                <tbody>
                  {recentMethods.map(m => (
                    <tr key={m.id} className="hover:bg-[#00e5c3]/5 transition-colors border-b border-[#1e2535] last:border-0">
                      <td className="px-4 py-2 text-[#e8edf5]">{m.name}</td>
                      <td className="px-4 py-2 text-[#b0b8cc]">{m.code}</td>
                      <td className="px-4 py-2">
                        <Badge status={m.category === 'Physical' ? 'info' : m.category === 'Chemical' ? 'numeric' : 'pending'} label={m.category} noDot />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </Card>

        {/* Products */}
        <Card className="flex flex-col">
          <div className="px-4 py-3 border-b border-[#1e2535]">
            <p className="text-sm font-semibold text-[#e8edf5]" style={{ fontFamily: 'Syne, sans-serif' }}>
              Product Categories
            </p>
          </div>
          <div className="p-4 grid grid-cols-2 gap-3 flex-1">
            {products.map(p => (
              <div key={p.id} className="bg-[#0e1118] border border-[#1e2535] rounded-lg p-3 hover:border-[#252d3d] transition-colors">
                <div className="text-2xl mb-1">{p.icon}</div>
                <p className="text-xs font-medium text-[#e8edf5] mb-1">{p.name}</p>
                <p className="text-[10px] text-[#7c8aaa]">{p.count} samples</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
