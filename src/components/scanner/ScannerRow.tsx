'use client'

import Link from 'next/link'
import { ExternalLink, Bot } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { SetupBadge, DirectionBadge } from './SetupBadge'
import { MagnitudeBar } from './MagnitudeBar'
import { MTFAlignmentPill } from './MTFAlignmentPill'
import { useUIStore } from '@/store/ui-store'
import { formatPrice, formatRelativeTime } from '@/lib/utils/format'
import { TIMEFRAME_LABELS } from '@/lib/strat/types'
import type { ColumnConfig, MTFSnapshot } from '@/lib/strat/types'

interface Setup {
  id: number
  tickerId: string
  timeframe: string
  comboString: string
  setupType: string
  direction: string
  magnitudePct: number
  signalLevel: number
  currentPrice: number
  inForce: boolean
  mtfAlignment?: string
  detectedAt: string | Date
  ticker: { id: string; name: string; sector: string | null }
}

interface ScannerRowProps {
  setup: Setup
  columns: ColumnConfig[]
  style?: React.CSSProperties
}

export function ScannerRow({ setup, columns, style }: ScannerRowProps) {
  const { openAIPanel } = useUIStore()

  let mtfSnapshot: MTFSnapshot | undefined
  try {
    if (setup.mtfAlignment) {
      mtfSnapshot = JSON.parse(setup.mtfAlignment) as MTFSnapshot
    }
  } catch { /* ignore */ }

  const visibleCols = columns.filter((c) => c.visible).sort((a, b) => a.order - b.order)

  return (
    <div
      style={style}
      className={cn(
        'flex items-center border-b border-border/50 hover:bg-accent/30 transition-colors cursor-default group',
        'text-sm'
      )}
    >
      {visibleCols.map((col) => (
        <div key={col.key} style={{ width: col.width, minWidth: col.width }} className="px-3 py-2 overflow-hidden">
          {renderCell(col.key, setup, mtfSnapshot, openAIPanel)}
        </div>
      ))}
    </div>
  )
}

function renderCell(
  key: string,
  setup: Setup,
  mtfSnapshot: MTFSnapshot | undefined,
  openAIPanel: (id: number) => void
) {
  switch (key) {
    case 'ticker':
      return (
        <div className="flex items-center gap-1.5">
          <Link
            href={`/chart/${setup.tickerId}`}
            className="font-bold text-foreground hover:text-primary transition-colors"
          >
            {setup.tickerId}
          </Link>
          <button
            onClick={() => openAIPanel(setup.id)}
            className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-primary"
          >
            <Bot className="w-3 h-3" />
          </button>
        </div>
      )

    case 'sector':
      return (
        <span className="text-xs text-muted-foreground truncate">
          {setup.ticker.sector ?? '—'}
        </span>
      )

    case 'timeframe':
      return (
        <span className="text-xs font-mono text-muted-foreground">
          {TIMEFRAME_LABELS[setup.timeframe as keyof typeof TIMEFRAME_LABELS] ?? setup.timeframe}
        </span>
      )

    case 'comboString':
      return (
        <SetupBadge
          comboString={setup.comboString}
          setupType={setup.setupType as import('@/lib/strat/types').SetupCategory}
          size="sm"
        />
      )

    case 'setupType':
      return (
        <span className="text-xs text-muted-foreground capitalize">
          {setup.setupType.replace('_', ' ')}
        </span>
      )

    case 'direction':
      return <DirectionBadge direction={setup.direction as import('@/lib/strat/types').Direction} />

    case 'magnitudePct':
      return <MagnitudeBar pct={setup.magnitudePct} signalLevel={setup.signalLevel} />

    case 'signalLevel':
      return (
        <span className="text-xs font-mono text-muted-foreground">
          {formatPrice(setup.signalLevel)}
        </span>
      )

    case 'currentPrice':
      return (
        <span className="text-xs font-mono">
          {formatPrice(setup.currentPrice)}
        </span>
      )

    case 'mtfScore': {
      const score = mtfSnapshot ? Object.keys(mtfSnapshot).length : 0
      return <MTFAlignmentPill score={score} snapshot={mtfSnapshot} compact />
    }

    case 'inForce':
      return setup.inForce ? (
        <span className="text-[10px] font-semibold text-green-400 bg-green-500/10 px-1.5 py-0.5 rounded">
          IN FORCE
        </span>
      ) : (
        <span className="text-muted-foreground text-xs">—</span>
      )

    case 'detectedAt':
      return (
        <span className="text-xs text-muted-foreground">
          {formatRelativeTime(new Date(setup.detectedAt))}
        </span>
      )

    default:
      return null
  }
}
