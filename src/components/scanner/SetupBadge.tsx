import { cn } from '@/lib/utils/cn'
import type { CandleType, SetupCategory, Direction } from '@/lib/strat/types'
import { SETUP_LABELS, SETUP_COLORS } from '@/lib/strat/setup-classifier'

interface SetupBadgeProps {
  comboString: string
  setupType?: SetupCategory
  direction?: Direction
  size?: 'sm' | 'md'
}

const CANDLE_COLORS: Record<string, string> = {
  '2U': 'text-green-400',
  '2D': 'text-red-400',
  '3': 'text-amber-400',
  '1': 'text-slate-400',
}

export function SetupBadge({ comboString, setupType, direction, size = 'md' }: SetupBadgeProps) {
  const parts = comboString.split('-')

  return (
    <div className="flex items-center gap-1.5">
      <span className={cn('font-mono font-semibold tracking-wide', size === 'sm' ? 'text-xs' : 'text-sm')}>
        {parts.map((part, i) => (
          <span key={i} className={CANDLE_COLORS[part] ?? 'text-foreground'}>
            {part}{i < parts.length - 1 && <span className="text-muted-foreground">-</span>}
          </span>
        ))}
      </span>
      {setupType && (
        <span className={cn(
          'inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium border',
          SETUP_COLORS[setupType]
        )}>
          {SETUP_LABELS[setupType]}
        </span>
      )}
    </div>
  )
}

interface DirectionBadgeProps { direction: Direction }
export function DirectionBadge({ direction }: DirectionBadgeProps) {
  return (
    <span className={cn(
      'inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold',
      direction === 'bullish' ? 'bg-green-500/15 text-green-400' :
      direction === 'bearish' ? 'bg-red-500/15 text-red-400' :
      'bg-amber-500/15 text-amber-400'
    )}>
      {direction === 'bullish' ? '▲' : direction === 'bearish' ? '▼' : '◆'} {direction}
    </span>
  )
}
