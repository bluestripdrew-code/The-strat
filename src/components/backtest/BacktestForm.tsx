'use client'

import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Play } from 'lucide-react'

interface BacktestFormProps {
  onStart?: (runId: number) => void
}

export default function BacktestForm({ onStart }: BacktestFormProps) {
  const qc = useQueryClient()
  const [form, setForm] = useState({
    name: '',
    universe: 'sp500',
    startDate: '2023-01-01',
    endDate: '2024-01-01',
    timeframes: ['daily'],
    entryRule: 'on_signal',
    exitRule: 'fixed_rr',
    riskRewardTarget: 2,
    stopAtrMultiple: 1.5,
  })
  const [running, setRunning] = useState(false)

  const run = async () => {
    setRunning(true)
    try {
      const res = await fetch('/api/backtest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name || 'Backtest', parameters: form }),
      })
      const data = await res.json()
      await qc.invalidateQueries({ queryKey: ['backtests'] })
      onStart?.(data.runId)
    } finally {
      setRunning(false)
    }
  }

  function set(key: string, value: unknown) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  return (
    <div className="p-4 space-y-4 bg-card border border-border rounded-xl">
      <h3 className="text-sm font-semibold">Backtest Configuration</h3>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Name</label>
          <input
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
            placeholder="My backtest"
            className="w-full px-3 py-2 text-sm bg-input border border-border rounded-md"
          />
        </div>

        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Universe</label>
          <select
            value={form.universe}
            onChange={(e) => set('universe', e.target.value)}
            className="w-full px-3 py-2 text-sm bg-input border border-border rounded-md"
          >
            <option value="sp500">S&P 500</option>
            <option value="etf">Popular ETFs</option>
            <option value="all">All</option>
          </select>
        </div>

        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Start Date</label>
          <input
            type="date"
            value={form.startDate}
            onChange={(e) => set('startDate', e.target.value)}
            className="w-full px-3 py-2 text-sm bg-input border border-border rounded-md"
          />
        </div>

        <div>
          <label className="text-xs text-muted-foreground mb-1 block">End Date</label>
          <input
            type="date"
            value={form.endDate}
            onChange={(e) => set('endDate', e.target.value)}
            className="w-full px-3 py-2 text-sm bg-input border border-border rounded-md"
          />
        </div>

        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Entry Rule</label>
          <select
            value={form.entryRule}
            onChange={(e) => set('entryRule', e.target.value)}
            className="w-full px-3 py-2 text-sm bg-input border border-border rounded-md"
          >
            <option value="on_signal">On Signal Close</option>
            <option value="on_open_next_bar">Next Bar Open</option>
          </select>
        </div>

        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Risk/Reward Target</label>
          <input
            type="number"
            min={1}
            max={10}
            step={0.5}
            value={form.riskRewardTarget}
            onChange={(e) => set('riskRewardTarget', parseFloat(e.target.value))}
            className="w-full px-3 py-2 text-sm bg-input border border-border rounded-md"
          />
        </div>

        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Stop (ATR×)</label>
          <input
            type="number"
            min={0.5}
            max={5}
            step={0.5}
            value={form.stopAtrMultiple}
            onChange={(e) => set('stopAtrMultiple', parseFloat(e.target.value))}
            className="w-full px-3 py-2 text-sm bg-input border border-border rounded-md"
          />
        </div>
      </div>

      <button
        onClick={run}
        disabled={running}
        className="flex items-center gap-2 px-4 py-2 text-sm bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50"
      >
        <Play className="w-4 h-4" />
        {running ? 'Starting…' : 'Run Backtest'}
      </button>
    </div>
  )
}
