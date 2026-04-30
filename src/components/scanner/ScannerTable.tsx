'use client'

import { useRef } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { useQuery } from '@tanstack/react-query'
import { useScannerStore } from '@/store/scanner-store'
import { ScannerRow } from './ScannerRow'
import { ChevronUp, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import type { SortableColumn } from '@/lib/strat/types'

interface ScannerTableProps {
  watchlistId?: number
}

export default function ScannerTable({ watchlistId }: ScannerTableProps) {
  const { filters, columns, sortBy, sortDir, setSortBy } = useScannerStore()

  const params = new URLSearchParams()
  if (filters.timeframes.length) params.set('timeframes', filters.timeframes.join(','))
  if (filters.setupTypes.length) params.set('setupTypes', filters.setupTypes.join(','))
  if (filters.directions.length) params.set('directions', filters.directions.join(','))
  if (filters.sectors.length) params.set('sectors', filters.sectors.join(','))
  if (filters.minMagnitudePct > 0) params.set('minMagnitude', String(filters.minMagnitudePct))
  if (filters.inForceOnly) params.set('inForceOnly', 'true')
  if (watchlistId) params.set('watchlistId', String(watchlistId))
  params.set('sortBy', sortBy)
  params.set('sortDir', sortDir)
  params.set('pageSize', '500')

  const { data, isLoading } = useQuery({
    queryKey: ['scanner', params.toString()],
    queryFn: () => fetch(`/api/scanner?${params}`).then((r) => r.json()),
    refetchInterval: 30_000,
  })

  const setups = data?.setups ?? []
  const visibleCols = columns.filter((c) => c.visible).sort((a, b) => a.order - b.order)

  const parentRef = useRef<HTMLDivElement>(null)
  const rowVirtualizer = useVirtualizer({
    count: setups.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 40,
    overscan: 20,
  })

  function handleSort(key: string) {
    if (!visibleCols.find((c) => c.key === key)?.sortable) return
    if (sortBy === key) {
      setSortBy(key as SortableColumn, sortDir === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(key as SortableColumn, 'desc')
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">
        Loading setups…
      </div>
    )
  }

  if (!setups.length) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-2 text-muted-foreground">
        <p className="text-sm">No setups found</p>
        <p className="text-xs">Try adjusting your filters or run a scan</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center border-b border-border bg-card/80 sticky top-0 z-10 shrink-0">
        {visibleCols.map((col) => (
          <div
            key={col.key}
            style={{ width: col.width, minWidth: col.width }}
            className={cn(
              'px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide select-none',
              col.sortable && 'cursor-pointer hover:text-foreground'
            )}
            onClick={() => handleSort(col.key)}
          >
            <div className="flex items-center gap-1">
              {col.label}
              {col.sortable && sortBy === col.key && (
                sortDir === 'asc'
                  ? <ChevronUp className="w-3 h-3" />
                  : <ChevronDown className="w-3 h-3" />
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Virtualized rows */}
      <div ref={parentRef} className="flex-1 overflow-auto">
        <div
          style={{ height: rowVirtualizer.getTotalSize() }}
          className="relative"
        >
          {rowVirtualizer.getVirtualItems().map((vRow) => (
            <ScannerRow
              key={setups[vRow.index].id}
              setup={setups[vRow.index]}
              columns={columns}
              style={{
                position: 'absolute',
                top: vRow.start,
                left: 0,
                right: 0,
                height: vRow.size,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
