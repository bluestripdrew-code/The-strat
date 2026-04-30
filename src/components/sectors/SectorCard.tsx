'use client'

import { cn } from '@/lib/utils/cn'
import type { SectorStat } from '@/lib/strat/types'

export default function SectorCard({ sector }: { sector: SectorStat }) {
  const bullPct = sector.setupCount > 0 ? (sector.bullishCount / sector.setupCount) * 100 : 0
  const bearPct = sector.setupCount > 0 ? (sector.bearishCount / sector.setupCount) * 100 : 0

  return (
    <div className="bg-card border border-border rounded-xl p-4 flex flex-col gap-3 hover:border-border/80 transition-colors">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold truncate">{sector.name}</h3>
          <p className="text-xs text-muted-foreground mt-0.5">{sector.setupCount} setups</p>
        </div>
        {sector.inForceCount > 0 && (
          <span className="text-[10px] font-bold text-green-400 bg-green-500/10 px-1.5 py-0.5 rounded shrink-0">
            {sector.inForceCount} IN FORCE
          </span>
        )}
      </div>

      {/* Bull/Bear bar */}
      <div className="flex h-2 rounded-full overflow-hidden gap-0.5">
        <div className="bg-green-500 rounded-l-full" style={{ width: `${bullPct}%` }} />
        <div className="bg-red-500 rounded-r-full" style={{ width: `${bearPct}%` }} />
      </div>

      <div className="flex items-center justify-between text-[11px]">
        <span className="text-green-400">▲ {sector.bullishCount} bull</span>
        <span className="text-red-400">▼ {sector.bearishCount} bear</span>
      </div>

      {sector.topTickers.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {sector.topTickers.map((t) => (
            <span key={t} className="text-[10px] bg-secondary px-1.5 py-0.5 rounded font-mono">
              {t}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
