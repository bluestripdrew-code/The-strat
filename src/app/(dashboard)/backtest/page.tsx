'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import BacktestForm from '@/components/backtest/BacktestForm'
import BacktestResults from '@/components/backtest/BacktestResults'

export default function BacktestPage() {
  const [activeRunId, setActiveRunId] = useState<number | null>(null)

  const { data: runsData } = useQuery({
    queryKey: ['backtests'],
    queryFn: () => fetch('/api/backtest').then((r) => r.json()),
  })

  const runs = runsData?.runs ?? []

  return (
    <div className="flex h-full overflow-hidden">
      <div className="w-96 flex flex-col border-r border-border overflow-auto p-4 space-y-4">
        <div>
          <h1 className="text-lg font-bold">Backtester</h1>
          <p className="text-xs text-muted-foreground">Test Strat setups on historical data</p>
        </div>
        <BacktestForm onStart={(id) => setActiveRunId(id)} />

        {runs.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Previous Runs</h3>
            {runs.map((r: { id: number; name?: string; status: string; winRate?: number; totalTrades?: number }) => (
              <button
                key={r.id}
                onClick={() => setActiveRunId(r.id)}
                className={`w-full text-left px-3 py-2 rounded-lg border transition-colors text-sm ${
                  activeRunId === r.id
                    ? 'border-primary/50 bg-primary/5'
                    : 'border-border hover:border-border/80 bg-card'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium truncate">{r.name ?? `Run #${r.id}`}</span>
                  <span className={`text-xs px-1.5 py-0.5 rounded ${
                    r.status === 'complete' ? 'bg-green-500/10 text-green-400' :
                    r.status === 'running' ? 'bg-blue-500/10 text-blue-400' :
                    r.status === 'error' ? 'bg-red-500/10 text-red-400' :
                    'bg-secondary text-muted-foreground'
                  }`}>
                    {r.status}
                  </span>
                </div>
                {r.status === 'complete' && (
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {r.totalTrades} trades · {((r.winRate ?? 0) * 100).toFixed(0)}% win rate
                  </p>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-auto p-4">
        {activeRunId ? (
          <BacktestResults runId={activeRunId} />
        ) : (
          <div className="flex flex-col items-center justify-center h-64 text-muted-foreground gap-2">
            <p className="text-sm">Select or run a backtest to see results</p>
          </div>
        )}
      </div>
    </div>
  )
}
