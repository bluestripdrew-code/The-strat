'use client'

import { useQuery } from '@tanstack/react-query'
import SectorCard from './SectorCard'
import type { SectorStat } from '@/lib/strat/types'

export default function SectorDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['sectors'],
    queryFn: () => fetch('/api/sectors').then((r) => r.json()),
    refetchInterval: 60_000,
  })

  const sectors: SectorStat[] = data?.sectors ?? []

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">
        Loading sector data…
      </div>
    )
  }

  if (!sectors.length) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-2 text-muted-foreground">
        <p className="text-sm">No sector data yet</p>
        <p className="text-xs">Run a scan to populate sector stats</p>
      </div>
    )
  }

  const totalSetups = sectors.reduce((sum, s) => sum + s.setupCount, 0)
  const totalBull = sectors.reduce((sum, s) => sum + s.bullishCount, 0)
  const totalBear = sectors.reduce((sum, s) => sum + s.bearishCount, 0)

  return (
    <div className="p-4 space-y-4">
      {/* Summary bar */}
      <div className="flex items-center gap-6 px-4 py-3 bg-card border border-border rounded-xl">
        <div>
          <p className="text-xs text-muted-foreground">Total Setups</p>
          <p className="text-2xl font-bold">{totalSetups}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Bullish</p>
          <p className="text-2xl font-bold text-green-400">{totalBull}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Bearish</p>
          <p className="text-2xl font-bold text-red-400">{totalBear}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Sectors</p>
          <p className="text-2xl font-bold">{sectors.length}</p>
        </div>
      </div>

      {/* Sector grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
        {sectors.map((s) => (
          <SectorCard key={s.name} sector={s} />
        ))}
      </div>
    </div>
  )
}
