import { prisma } from '../client'
import type { ScannerFilter, SortableColumn, Timeframe } from '@/lib/strat/types'

export async function getSetups(
  filter: Partial<ScannerFilter> = {},
  sortBy: SortableColumn = 'detectedAt',
  sortDir: 'asc' | 'desc' = 'desc',
  page = 1,
  pageSize = 100
) {
  const where: Record<string, unknown> = { isActive: true }

  if (filter.timeframes?.length) {
    where.timeframe = { in: filter.timeframes }
  }
  if (filter.setupTypes?.length) {
    where.setupType = { in: filter.setupTypes }
  }
  if (filter.directions?.length) {
    where.direction = { in: filter.directions }
  }
  if (filter.inForceOnly) {
    where.inForce = true
  }
  if (filter.minMagnitudePct !== undefined) {
    where.magnitudePct = { gte: filter.minMagnitudePct }
  }
  if (filter.maxMagnitudePct !== undefined) {
    where.magnitudePct = {
      ...(where.magnitudePct as object ?? {}),
      lte: filter.maxMagnitudePct,
    }
  }

  const columnMap: Record<string, string> = {
    ticker: 'tickerId',
    timeframe: 'timeframe',
    comboString: 'comboString',
    setupType: 'setupType',
    direction: 'direction',
    magnitudePct: 'magnitudePct',
    currentPrice: 'currentPrice',
    detectedAt: 'detectedAt',
  }

  const orderByField = columnMap[sortBy] ?? 'detectedAt'

  const [total, setups] = await Promise.all([
    prisma.setup.count({ where }),
    prisma.setup.findMany({
      where,
      include: {
        ticker: { select: { id: true, name: true, sector: true, industry: true } },
      },
      orderBy: { [orderByField]: sortDir },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ])

  return { setups, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
}

export async function upsertSetup(data: {
  tickerId: string
  timeframe: string
  candleOpenTime: Date
  comboString: string
  setupType: string
  direction: string
  candleType: string
  magnitudePct: number
  signalLevel: number
  currentPrice: number
  inForce: boolean
  inForceTimeframe?: string
  mtfAlignment?: string
  atrValue?: number
}) {
  const existing = await prisma.setup.findFirst({
    where: {
      tickerId: data.tickerId,
      timeframe: data.timeframe,
      candleOpenTime: data.candleOpenTime,
      isActive: true,
    },
  })

  if (existing) {
    return prisma.setup.update({
      where: { id: existing.id },
      data: {
        magnitudePct: data.magnitudePct,
        currentPrice: data.currentPrice,
        inForce: data.inForce,
        mtfAlignment: data.mtfAlignment,
      },
    })
  }

  return prisma.setup.create({ data })
}

export async function deactivateOldSetups(olderThan: Date) {
  return prisma.setup.updateMany({
    where: { detectedAt: { lt: olderThan }, isActive: true },
    data: { isActive: false },
  })
}
