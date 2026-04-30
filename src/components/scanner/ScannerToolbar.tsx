'use client'

import { SlidersHorizontal } from 'lucide-react'
import { useScannerStore } from '@/store/scanner-store'
import { useUIStore } from '@/store/ui-store'
import ColumnManager from './ColumnManager'
import SaveViewDialog from './SaveViewDialog'
import { useQuery } from '@tanstack/react-query'
import { cn } from '@/lib/utils/cn'

export default function ScannerToolbar({ total }: { total?: number }) {
  const { filterPanelOpen, setFilterPanel } = useUIStore()
  const { filters, resetFilters, loadView, setActiveViewId } = useScannerStore()

  const { data: viewsData } = useQuery({
    queryKey: ['views'],
    queryFn: () => fetch('/api/views').then((r) => r.json()),
  })

  const activeFilters = [
    filters.timeframes.length > 0,
    filters.setupTypes.length > 0,
    filters.directions.length > 0,
    filters.inForceOnly,
    filters.mtfAlignedOnly,
    filters.minMagnitudePct > 0,
  ].filter(Boolean).length

  return (
    <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border bg-card/50 flex-wrap">
      {/* Filter toggle */}
      <button
        onClick={() => setFilterPanel(!filterPanelOpen)}
        className={cn(
          'flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md border transition-colors',
          filterPanelOpen
            ? 'bg-primary/10 border-primary/40 text-primary'
            : 'border-border text-muted-foreground hover:text-foreground'
        )}
      >
        <SlidersHorizontal className="w-3.5 h-3.5" />
        Filters
        {activeFilters > 0 && (
          <span className="ml-0.5 flex items-center justify-center w-4 h-4 text-[9px] font-bold bg-primary text-primary-foreground rounded-full">
            {activeFilters}
          </span>
        )}
      </button>

      {activeFilters > 0 && (
        <button onClick={resetFilters} className="text-xs text-muted-foreground hover:text-foreground">
          Clear
        </button>
      )}

      {/* Saved views */}
      {viewsData?.views?.length > 0 && (
        <div className="flex items-center gap-1 ml-1">
          {viewsData.views.slice(0, 5).map((v: { id: number; name: string }) => (
            <button
              key={v.id}
              onClick={() => {
                loadView({ id: v.id, name: v.name, filters, columns: [], sortBy: 'detectedAt', sortDir: 'desc' })
                setActiveViewId(v.id)
              }}
              className="px-2 py-1 text-xs rounded border border-border text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors truncate max-w-24"
            >
              {v.name}
            </button>
          ))}
        </div>
      )}

      <div className="flex-1" />

      {total != null && (
        <span className="text-xs text-muted-foreground">{total} setups</span>
      )}

      <ColumnManager />
      <SaveViewDialog />
    </div>
  )
}
