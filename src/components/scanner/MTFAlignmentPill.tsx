import { cn } from '@/lib/utils/cn'
import type { MTFSnapshot } from '@/lib/strat/types'
import { TIMEFRAME_LABELS } from '@/lib/strat/types'

interface MTFAlignmentPillProps {
  score: number
  snapshot?: MTFSnapshot
  compact?: boolean
}

const TYPE_DOT: Record<string, string> = {
  '2U': 'bg-green-500',
  '2D': 'bg-red-500',
  '3': 'bg-amber-500',
  '1': 'bg-slate-600',
}

export function MTFAlignmentPill({ score, snapshot, compact = false }: MTFAlignmentPillProps) {
  if (compact || !snapshot) {
    return (
      <span className={cn(
        'inline-flex items-center justify-center w-8 h-5 rounded text-[10px] font-bold',
        score >= 4 ? 'bg-green-500/20 text-green-400' :
        score >= 2 ? 'bg-yellow-500/20 text-yellow-400' :
        'bg-slate-700 text-slate-400'
      )}>
        {score}/6
      </span>
    )
  }

  return (
    <div className="flex items-center gap-0.5">
      {Object.entries(snapshot).map(([tf, type]) => (
        <div
          key={tf}
          className={cn('w-2 h-2 rounded-full', TYPE_DOT[type] ?? 'bg-slate-700')}
          title={`${TIMEFRAME_LABELS[tf as keyof typeof TIMEFRAME_LABELS] ?? tf}: ${type}`}
        />
      ))}
    </div>
  )
}
