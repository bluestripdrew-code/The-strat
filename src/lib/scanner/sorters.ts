import type { SortableColumn } from '@/lib/strat/types'

export const SORTABLE_COLUMNS: Record<SortableColumn, string> = {
  ticker: 'tickerId',
  timeframe: 'timeframe',
  comboString: 'comboString',
  setupType: 'setupType',
  direction: 'direction',
  magnitudePct: 'magnitudePct',
  currentPrice: 'currentPrice',
  volume: 'currentPrice',
  mtfScore: 'magnitudePct',
  detectedAt: 'detectedAt',
  sector: 'tickerId',
}

export function toOrderBy(
  sortBy: SortableColumn,
  sortDir: 'asc' | 'desc'
): Record<string, string> {
  const field = SORTABLE_COLUMNS[sortBy] ?? 'detectedAt'
  return { [field]: sortDir }
}
