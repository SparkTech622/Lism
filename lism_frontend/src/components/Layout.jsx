import { useState, useEffect } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useApp } from '../store/AppContext'
import {
  LayoutDashboard, FlaskConical, Package, BookOpen,
  Beaker, FileText, Settings, AlertTriangle
} from 'lucide-react'

const navItems = [
  { to: '/',          icon: LayoutDashboard, label: 'Dashboard',  section: 'main' },
  { to: '/samples',   icon: FlaskConical,    label: 'Samples',    section: 'main', badgeKey: 'inprogress' },
  { to: '/products',  icon: Package,         label: 'Products',   section: 'main' },
  { to: '/methods',   icon: BookOpen,        label: 'Methods',    section: 'lab'  },
  { to: '/reagents',  icon: Beaker,          label: 'Reagents',   section: 'lab', badgeKey: 'lowstock' },
  { to: '/reports',   icon: FileText,        label: 'Reports',    section: 'lab'  },
  { to: '/settings',  icon: Settings,        label: 'Settings',   section: 'sys'  },
]

function Clock() {
  const [time, setTime] = useState(new Date())
  useEffect(() => { const id = setInterval(() => setTime(new Date()), 1000); return () => clearInterval(id) }, [])
  return (
    <span className="text-[11px] text-[#7c8aaa] font-mono">
      {time.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
      {' · '}
      {time.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
    </span>
  )
}

export default function Layout() {
  const { samples, reagents } = useApp()
  const inprogress = samples.filter(s => s.status === 'inprogress').length
  const lowstock   = reagents.filter(r => r.current <= r.min).length

  const getBadge = (key) => {
    if (key === 'inprogress' && inprogress > 0) return { count: inprogress, color: 'text-[#00e5c3] bg-[#00e5c3]/10 border-[#00e5c3]/20' }
    if (key === 'lowstock'   && lowstock   > 0) return { count: lowstock,   color: 'text-[#ff3d5a] bg-[#ff3d5a]/10 border-[#ff3d5a]/20' }
    return null
  }

  const sections = [
    { key: 'main', label: 'Main'   },
    { key: 'lab',  label: 'Lab'    },
    { key: 'sys',  label: 'System' },
  ]

  return (
    <div className="grid h-screen" style={{ gridTemplateColumns: '220px 1fr', gridTemplateRows: '56px 1fr' }}>

      {/* Topbar */}
      <header className="col-span-2 flex items-center justify-between px-6 bg-[#0e1118] border-b border-[#1e2535] z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-[#00e5c3] rounded flex items-center justify-center">
            <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4">
              <path d="M8 2L14 5.5V10.5L8 14L2 10.5V5.5L8 2Z" stroke="#090c12" strokeWidth="1.5"/>
              <circle cx="8" cy="8" r="2" fill="#090c12"/>
            </svg>
          </div>
          <div>
            <p className="text-sm font-bold text-[#e8edf5] leading-none" style={{ fontFamily: 'Syne, sans-serif' }}>Micro-LIMS</p>
            <p className="text-[9px] uppercase tracking-widest text-[#7c8aaa] mt-0.5">Laboratory Information System</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Clock />
          <div className="w-1.5 h-1.5 rounded-full bg-[#00e5c3] pulse-dot" />
          <div className="flex items-center gap-2 px-2.5 py-1 border border-[#252d3d] rounded-md cursor-pointer hover:bg-[#181d28] transition-colors">
            <div className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold text-[#090c12]" style={{ background: 'linear-gradient(135deg,#00e5c3,#4d9fff)' }}>JD</div>
            <span className="text-xs text-[#b0b8cc]">J. Doe</span>
          </div>
        </div>
      </header>

      {/* Sidebar */}
      <aside className="bg-[#0e1118] border-r border-[#1e2535] overflow-y-auto flex flex-col py-3">
        {sections.map((sec, si) => (
          <div key={sec.key} className="px-3 mb-1">
            {si > 0 && <div className="h-px bg-[#1e2535] my-2 mx-1" />}
            <p className="text-[9px] uppercase tracking-widest text-[#7c8aaa] px-2 py-1.5 font-medium">{sec.label}</p>
            {navItems.filter(n => n.section === sec.key).map(item => {
              const badge = item.badgeKey ? getBadge(item.badgeKey) : null
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-2.5 py-2 rounded-md mb-0.5 text-xs transition-all border ${
                      isActive
                        ? 'bg-[#00e5c3]/15 text-[#00e5c3] border-[#00e5c3]/25 relative'
                        : 'text-[#b0b8cc] border-transparent hover:bg-[#131720] hover:text-[#e8edf5]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-3/5 bg-[#00e5c3] rounded-r" />}
                      <item.icon size={14} className="flex-shrink-0 opacity-80" />
                      <span className="font-mono">{item.label}</span>
                      {badge && (
                        <span className={`ml-auto text-[9px] px-1.5 py-0.5 rounded border font-medium ${badge.color}`}>
                          {badge.count}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              )
            })}
          </div>
        ))}
      </aside>

      {/* Main */}
      <main className="overflow-y-auto bg-[#090c12] px-8 py-7">
        <Outlet />
      </main>
    </div>
  )
}