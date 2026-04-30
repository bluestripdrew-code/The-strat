import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  ScannerFilter,
  ColumnConfig,
  SortableColumn,
  ScannerViewConfig,
} from '@/lib/strat/types'
import { DEFAULT_FILTER, DEFAULT_COLUMNS } from '@/lib/strat/types'

interface ScannerState {
  filters: ScannerFilter
  columns: ColumnConfig[]
  sortBy: SortableColumn
  sortDir: 'asc' | 'desc'
  activeViewId: number | null
  setFilter: <K extends keyof ScannerFilter>(key: K, value: ScannerFilter[K]) => void
  resetFilters: () => void
  setColumns: (cols: ColumnConfig[]) => void
  toggleColumn: (key: string) => void
  setSortBy: (col: SortableColumn, dir: 'asc' | 'desc') => void
  loadView: (view: ScannerViewConfig) => void
  setActiveViewId: (id: number | null) => void
}

export const useScannerStore = create<ScannerState>()(
  persist(
    (set) => ({
      filters: DEFAULT_FILTER,
      columns: DEFAULT_COLUMNS,
      sortBy: 'detectedAt',
      sortDir: 'desc',
      activeViewId: null,

      setFilter: (key, value) =>
        set((s) => ({ filters: { ...s.filters, [key]: value } })),

      resetFilters: () => set({ filters: DEFAULT_FILTER }),

      setColumns: (cols) => set({ columns: cols }),

      toggleColumn: (key) =>
        set((s) => ({
          columns: s.columns.map((c) =>
            c.key === key ? { ...c, visible: !c.visible } : c
          ),
        })),

      setSortBy: (col, dir) => set({ sortBy: col, sortDir: dir }),

      loadView: (view) =>
        set({
          filters: view.filters,
          columns: view.columns,
          sortBy: view.sortBy,
          sortDir: view.sortDir,
          activeViewId: view.id ?? null,
        }),

      setActiveViewId: (id) => set({ activeViewId: id }),
    }),
    { name: 'scanner-store' }
  )
)
