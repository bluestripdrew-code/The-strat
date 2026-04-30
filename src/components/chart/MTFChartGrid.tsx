'use client'

import dynamic from 'next/dynamic'
import { TIMEFRAME_LABELS } from '@/lib/strat/types'
import type { Timeframe } from '@/lib/strat/types'

const StratChart = dynamic(() => import('./StratChart'), { ssr: false })

interface MTFChartGridProps {
  ticker: string
}

const GRID_TIMEFRAMES: Timeframe[] = ['monthly', 'weekly', 'daily', '60m']

export default function MTFChartGrid({ ticker }: MTFChartGridProps) {
  return (
    <div className="grid grid-cols-2 gap-2 p-3 h-full">
      {GRID_TIMEFRAMES.map((tf) => (
        <div key={tf} className="flex flex-col border border-border rounded-lg overflow-hidden bg-card">
          <div className="flex items-center gap-2 px-3 py-1.5 border-b border-border">
            <span className="text-xs font-semibold text-muted-foreground">
              {TIMEFRAME_LABELS[tf]}
            </span>
            <span className="text-xs text-muted-foreground">{ticker}</span>
          </div>
          <StratChart ticker={ticker} timeframe={tf} height={220} />
        </div>
      ))}
    </div>
  )
}
