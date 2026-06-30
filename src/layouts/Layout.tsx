import { NavLink, Outlet } from 'react-router-dom'
import {
  LayoutDashboard, Package, Search, Brain, AlertTriangle, FileText, Sparkles, Zap
} from 'lucide-react'
import clsx from 'clsx'

const NAV = [
  { to: '/',         icon: LayoutDashboard, label: 'Dashboard'     },
  { to: '/products', icon: Package,         label: 'Products'      },
  { to: '/search',   icon: Search,          label: 'Semantic Search'},
  { to: '/analysis', icon: Brain,           label: 'Sentiment'     },
  { to: '/report',   icon: FileText,        label: 'Exclusive Report' },
  { to: '/review-intelligence', icon: Sparkles, label: 'Review Intelligence' },
  { to: '/issues',   icon: AlertTriangle,   label: 'Issues'        },
]

export default function Layout() {
  return (
    <div className="flex h-screen bg-ink text-light font-body overflow-hidden">
      {/* ── Sidebar ── */}
      <aside className="w-56 shrink-0 flex flex-col border-r border-frost bg-steel">
        {/* Logo */}
        <div className="px-5 py-5 flex items-center gap-2.5 border-b border-frost">
          <div className="w-7 h-7 rounded-md bg-glow flex items-center justify-center">
            <Zap size={14} className="text-ink" strokeWidth={2.5} />
          </div>
          <span className="font-display font-700 text-[15px] tracking-tight text-white">
            Review<span className="text-glow">IQ</span>
          </span>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5">
          {NAV.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => clsx(
                'flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all duration-150',
                isActive
                  ? 'bg-mist text-white font-medium'
                  : 'text-dim hover:text-light hover:bg-mist/50'
              )}
            >
              <Icon size={15} strokeWidth={1.8} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-frost">
          <p className="text-[11px] text-dim font-mono">v1.0.0 MVP</p>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}
