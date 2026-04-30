'use client'

import { useEffect, useState } from 'react'
import { useAlertStore } from '@/store/alert-store'
import { useSSEAlerts } from '@/hooks/useSSEAlerts'
import { X, AlertTriangle, Zap } from 'lucide-react'
import type { LiveAlert } from '@/lib/strat/types'
import { cn } from '@/lib/utils/cn'

export default function AlertBanner() {
  useSSEAlerts()

  const { alerts } = useAlertStore()
  const [visible, setVisible] = useState<LiveAlert | null>(null)

  useEffect(() => {
    const high = alerts.find((a) => a.severity === 'high')
    if (high) {
      setVisible(high)
      const t = setTimeout(() => setVisible(null), 8_000)
      return () => clearTimeout(t)
    }
  }, [alerts])

  if (!visible) return null

  return (
    <div className={cn(
      'animate-slide-in fixed top-4 right-4 z-50 flex items-center gap-3',
      'max-w-sm w-full px-4 py-3 rounded-lg shadow-lg border',
      visible.severity === 'high'
        ? 'bg-amber-900/90 border-amber-500/50 text-amber-100'
        : 'bg-card border-border text-foreground'
    )}>
      {visible.alertType === 'simultaneous_break' ? (
        <Zap className="w-4 h-4 text-amber-400 shrink-0" />
      ) : (
        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
      )}
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold truncate">{visible.tickerId}</p>
        <p className="text-xs truncate opacity-80">{visible.message}</p>
      </div>
      <button onClick={() => setVisible(null)} className="shrink-0 opacity-60 hover:opacity-100">
        <X className="w-3 h-3" />
      </button>
    </div>
  )
}
