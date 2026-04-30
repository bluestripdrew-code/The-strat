'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  BarChart2,
  Activity,
  BookOpen,
  Calendar,
  TrendingUp,
  List,
  ChevronLeft,
  ChevronRight,
  Zap,
} from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { useUIStore } from '@/store/ui-store'

const NAV = [
  { href: '/scanner', label: 'Scanner', icon: Activity },
  { href: '/sectors', label: 'Sectors', icon: BarChart2 },
  { href: '/watchlist', label: 'Watchlists', icon: List },
  { href: '/calendar', label: 'Calendar', icon: Calendar },
  { href: '/backtest', label: 'Backtest', icon: TrendingUp },
]

export default function Sidebar() {
  const pathname = usePathname()
  const { sidebarOpen, toggleSidebar } = useUIStore()

  return (
    <aside
      className={cn(
        'flex flex-col bg-card border-r border-border transition-all duration-200 shrink-0',
        sidebarOpen ? 'w-52' : 'w-14'
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-2 px-3 py-4 border-b border-border">
        <div className="flex items-center justify-center w-8 h-8 rounded bg-primary/20 shrink-0">
          <Zap className="w-4 h-4 text-primary" />
        </div>
        {sidebarOpen && (
          <span className="font-bold text-sm text-foreground truncate">
            Strat Scanner
          </span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 space-y-1">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-2 py-2 rounded-md text-sm transition-colors',
                active
                  ? 'bg-primary/15 text-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent'
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {sidebarOpen && <span>{label}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Collapse toggle */}
      <button
        onClick={toggleSidebar}
        className="flex items-center justify-center p-3 border-t border-border text-muted-foreground hover:text-foreground"
      >
        {sidebarOpen ? (
          <ChevronLeft className="w-4 h-4" />
        ) : (
          <ChevronRight className="w-4 h-4" />
        )}
      </button>
    </aside>
  )
}
