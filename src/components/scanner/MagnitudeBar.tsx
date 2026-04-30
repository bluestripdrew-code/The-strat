import { cn } from '@/lib/utils/cn'
import { magnitudeLabel } from '@/lib/strat/magnitude'

interface MagnitudeBarProps {
  pct: number
  signalLevel?: number
}

export function MagnitudeBar({ pct, signalLevel }: MagnitudeBarProps) {
  const clamped = Math.min(pct, 100)
  const color =
    pct >= 100 ? 'bg-green-500' :
    pct >= 85 ? 'bg-green-400' :
    pct >= 60 ? 'bg-yellow-400' :
    pct >= 30 ? 'bg-orange-400' :
    'bg-slate-500'

  return (
    <div className="flex items-center gap-2 w-full">
      <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
        <div
          className={cn('h-full rounded-full transition-all', color)}
          style={{ width: `${clamped}%` }}
        />
      </div>
      <span className={cn(
        'text-[11px] font-mono shrink-0 w-10 text-right',
        pct >= 85 ? 'text-green-400' :
        pct >= 60 ? 'text-yellow-400' :
        pct >= 30 ? 'text-orange-400' : 'text-muted-foreground'
      )}>
        {pct.toFixed(0)}%
      </span>
    </div>
  )
}
