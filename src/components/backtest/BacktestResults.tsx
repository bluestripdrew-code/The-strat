'use client'

import { useQuery } from '@tanstack/react-query'
import { formatPct } from '@/lib/utils/format'
import { cn } from '@/lib/utils/cn'

interface BacktestResultsProps {
  runId: number
}

export default function BacktestResults({ runId }: BacktestResultsProps) {
  const { data } = useQuery<{ run: Record<string, unknown> & { status: string; totalTrades?: number; winRate?: number; avgRR?: number; sharpeRatio?: number; maxDrawdown?: number; totalReturn?: number; trades?: unknown[] } }>({
    queryKey: ['backtest', runId],
    queryFn: () => fetch(`/api/backtest/${runId}`).then((r) => r.json()),
    refetchInterval: (query) => {
      const d = query.state.data
      return d?.run?.status === 'running' || d?.run?.status === 'pending' ? 3000 : false
    },
  })

  const run = data?.run

  if (!run) return <div className="text-sm text-muted-foreground p-4">Loading…</div>

  if (run.status === 'pending' || run.status === 'running') {
    return (
      <div className="flex items-center gap-3 p-4 text-sm text-muted-foreground">
        <div className="w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        {run.status === 'pending' ? 'Queued…' : 'Running backtest…'}
      </div>
    )
  }

  if (run.status === 'error') {
    return <div className="text-sm text-red-400 p-4">Backtest failed.</div>
  }

  const stats = [
    { label: 'Total Trades', value: run.totalTrades ?? 0, format: 'int' },
    { label: 'Win Rate', value: (run.winRate ?? 0) * 100, format: 'pct' },
    { label: 'Avg R/R', value: run.avgRR ?? 0, format: 'num2' },
    { label: 'Sharpe', value: run.sharpeRatio ?? 0, format: 'num2' },
    { label: 'Max DD', value: run.maxDrawdown ?? 0, format: 'pct' },
    { label: 'Total Return', value: run.totalReturn ?? 0, format: 'pct' },
  ]

  const formatVal = (v: number, fmt: string) => {
    if (fmt === 'int') return v.toFixed(0)
    if (fmt === 'pct') return formatPct(v)
    return v.toFixed(2)
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="bg-card border border-border rounded-lg p-3">
            <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
            <p className={cn(
              'text-lg font-bold',
              s.label === 'Win Rate' && s.value >= 50 ? 'text-green-400' : '',
              s.label === 'Total Return' && s.value >= 0 ? 'text-green-400' : s.value < 0 ? 'text-red-400' : ''
            )}>
              {formatVal(s.value, s.format)}
            </p>
          </div>
        ))}
      </div>

      {Array.isArray(run.trades) && run.trades.length > 0 && (
        <div className="border border-border rounded-lg overflow-hidden">
          <div className="flex items-center px-4 py-2 border-b border-border bg-card/60">
            <span className="text-xs font-semibold text-muted-foreground flex-1">Ticker</span>
            <span className="text-xs font-semibold text-muted-foreground w-20">TF</span>
            <span className="text-xs font-semibold text-muted-foreground w-24">Combo</span>
            <span className="text-xs font-semibold text-muted-foreground w-20">Entry</span>
            <span className="text-xs font-semibold text-muted-foreground w-20">Exit</span>
            <span className="text-xs font-semibold text-muted-foreground w-16 text-right">P&L</span>
          </div>
          {(run.trades as Array<{
            id: number
            tickerId: string
            timeframe: string
            comboString: string
            entryPrice: number
            exitPrice?: number
            pnlPct?: number
            outcome: string
          }>).slice(0, 100).map((t) => (
            <div key={t.id} className="flex items-center px-4 py-1.5 border-b border-border/40 hover:bg-accent/20 text-xs">
              <span className="flex-1 font-mono font-bold">{t.tickerId}</span>
              <span className="w-20 text-muted-foreground">{t.timeframe}</span>
              <span className="w-24 font-mono">{t.comboString}</span>
              <span className="w-20 font-mono">${t.entryPrice.toFixed(2)}</span>
              <span className="w-20 font-mono text-muted-foreground">
                {t.exitPrice ? `$${t.exitPrice.toFixed(2)}` : '—'}
              </span>
              <span className={cn(
                'w-16 text-right font-bold',
                t.outcome === 'win' ? 'text-green-400' :
                t.outcome === 'loss' ? 'text-red-400' : 'text-muted-foreground'
              )}>
                {t.pnlPct != null ? formatPct(t.pnlPct) : '—'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
