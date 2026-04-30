import type { ScannerFilter } from '@/lib/strat/types'

export function buildWhereClause(filter: Partial<ScannerFilter>): Record<string, unknown> {
  const where: Record<string, unknown> = { isActive: true }

  if (filter.timeframes?.length) where.timeframe = { in: filter.timeframes }
  if (filter.setupTypes?.length) where.setupType = { in: filter.setupTypes }
  if (filter.directions?.length) where.direction = { in: filter.directions }
  if (filter.inForceOnly) where.inForce = true

  const magClauses: Record<string, number> = {}
  if (filter.minMagnitudePct != null) magClauses.gte = filter.minMagnitudePct
  if (filter.maxMagnitudePct != null) magClauses.lte = filter.maxMagnitudePct
  if (Object.keys(magClauses).length) where.magnitudePct = magClauses

  return where
}
