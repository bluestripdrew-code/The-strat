'use client'

import { X } from 'lucide-react'
import { useScannerStore } from '@/store/scanner-store'
import { useUIStore } from '@/store/ui-store'
import { TIMEFRAME_LABELS } from '@/lib/strat/types'
import type { Timeframe, SetupCategory, Direction } from '@/lib/strat/types'
import { cn } from '@/lib/utils/cn'

const TIMEFRAMES: Timeframe[] = ['monthly', 'weekly', 'daily', '60m', '30m', '15m']
const SETUP_TYPES: SetupCategory[] = ['reversal', 'continuation', 'broadening', 'inside_out']
const DIRECTIONS: Direction[] = ['bullish', 'bearish', 'neutral']

function ToggleChip({
  label,
  active,
  onClick,
  colorClass,
}: {
  label: string
  active: boolean
  onClick: () => void
  colorClass?: string
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'px-2.5 py-1 rounded text-xs font-medium border transition-colors',
        active
          ? colorClass ?? 'bg-primary/20 border-primary/50 text-primary'
          : 'border-border text-muted-foreground hover:border-border/80 hover:text-foreground'
      )}
    >
      {label}
    </button>
  )
}

export default function FilterPanel() {
  const { filterPanelOpen, setFilterPanel } = useUIStore()
  const { filters, setFilter, resetFilters } = useScannerStore()

  if (!filterPanelOpen) return null

  function toggleArray<T>(arr: T[], item: T): T[] {
    return arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item]
  }

  return (
    <div className="flex flex-col w-72 border-r border-border bg-card h-full overflow-y-auto shrink-0">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h3 className="text-sm font-semibold">Filters</h3>
        <div className="flex items-center gap-2">
          <button onClick={resetFilters} className="text-xs text-muted-foreground hover:text-foreground">
            Reset
          </button>
          <button onClick={() => setFilterPanel(false)}>
            <X className="w-4 h-4 text-muted-foreground hover:text-foreground" />
          </button>
        </div>
      </div>

      <div className="p-4 space-y-5">
        {/* Timeframes */}
        <div>
          <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Timeframes</p>
          <div className="flex flex-wrap gap-1.5">
            {TIMEFRAMES.map((tf) => (
              <ToggleChip
                key={tf}
                label={TIMEFRAME_LABELS[tf]}
                active={filters.timeframes.includes(tf)}
                onClick={() => setFilter('timeframes', toggleArray(filters.timeframes, tf))}
              />
            ))}
          </div>
        </div>

        {/* Setup Types */}
        <div>
          <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Setup Type</p>
          <div className="flex flex-wrap gap-1.5">
            {SETUP_TYPES.map((t) => (
              <ToggleChip
                key={t}
                label={t.replace('_', '-')}
                active={filters.setupTypes.includes(t)}
                onClick={() => setFilter('setupTypes', toggleArray(filters.setupTypes, t))}
              />
            ))}
          </div>
        </div>

        {/* Direction */}
        <div>
          <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Direction</p>
          <div className="flex gap-1.5">
            {DIRECTIONS.map((d) => (
              <ToggleChip
                key={d}
                label={d}
                active={filters.directions.includes(d)}
                onClick={() => setFilter('directions', toggleArray(filters.directions, d))}
                colorClass={
                  d === 'bullish' ? 'bg-green-500/20 border-green-500/50 text-green-400' :
                  d === 'bearish' ? 'bg-red-500/20 border-red-500/50 text-red-400' :
                  'bg-amber-500/20 border-amber-500/50 text-amber-400'
                }
              />
            ))}
          </div>
        </div>

        {/* Magnitude */}
        <div>
          <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
            Min Magnitude: {filters.minMagnitudePct}%
          </p>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={filters.minMagnitudePct}
            onChange={(e) => setFilter('minMagnitudePct', parseInt(e.target.value))}
            className="w-full accent-primary"
          />
        </div>

        {/* MTF Score */}
        <div>
          <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
            Min MTF Score: {filters.minMtfScore}
          </p>
          <input
            type="range"
            min={0}
            max={6}
            step={1}
            value={filters.minMtfScore}
            onChange={(e) => setFilter('minMtfScore', parseInt(e.target.value))}
            className="w-full accent-primary"
          />
        </div>

        {/* In Force Only */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">In Force Only</span>
          <button
            onClick={() => setFilter('inForceOnly', !filters.inForceOnly)}
            className={cn(
              'relative w-10 h-5 rounded-full transition-colors',
              filters.inForceOnly ? 'bg-primary' : 'bg-secondary'
            )}
          >
            <span className={cn(
              'absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform',
              filters.inForceOnly ? 'translate-x-5' : 'translate-x-0'
            )} />
          </button>
        </div>

        {/* MTF Aligned Only */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">MTF Aligned</span>
          <button
            onClick={() => setFilter('mtfAlignedOnly', !filters.mtfAlignedOnly)}
            className={cn(
              'relative w-10 h-5 rounded-full transition-colors',
              filters.mtfAlignedOnly ? 'bg-primary' : 'bg-secondary'
            )}
          >
            <span className={cn(
              'absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform',
              filters.mtfAlignedOnly ? 'translate-x-5' : 'translate-x-0'
            )} />
          </button>
        </div>
      </div>
    </div>
  )
}
