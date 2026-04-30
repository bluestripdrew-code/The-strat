'use client'

import { Bell, RefreshCw } from 'lucide-react'
import { useAlertStore } from '@/store/alert-store'
import { cn } from '@/lib/utils/cn'

export default function Topbar() {
  const { unreadCount, isConnected, markAllRead } = useAlertStore()

  const handleScanNow = async () => {
    try {
      await fetch('/api/scanner/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ timeframes: ['daily', 'weekly', 'monthly'] }),
      })
    } catch {
      // ignore
    }
  }

  return (
    <header className="h-12 flex items-center justify-between px-4 border-b border-border bg-card shrink-0">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <div
          className={cn(
            'w-2 h-2 rounded-full',
            isConnected ? 'bg-green-500 live-dot' : 'bg-slate-500'
          )}
        />
        <span>{isConnected ? 'Live' : 'Disconnected'}</span>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={handleScanNow}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
        >
          <RefreshCw className="w-3 h-3" />
          Scan Now
        </button>

        <button
          onClick={markAllRead}
          className="relative flex items-center justify-center w-8 h-8 rounded-md hover:bg-accent transition-colors"
        >
          <Bell className="w-4 h-4 text-muted-foreground" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center w-4 h-4 text-[9px] font-bold bg-destructive text-white rounded-full">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
      </div>
    </header>
  )
}
