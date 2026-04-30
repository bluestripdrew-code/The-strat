import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/client'
import { buildWhereClause } from '@/lib/scanner/filters'
import { toOrderBy } from '@/lib/scanner/sorters'
import type { ScannerFilter, SortableColumn } from '@/lib/strat/types'

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams

  const filter: Partial<ScannerFilter> = {}

  const tfs = p.get('timeframes')
  if (tfs) filter.timeframes = tfs.split(',') as ScannerFilter['timeframes']

  const types = p.get('setupTypes')
  if (types) filter.setupTypes = types.split(',') as ScannerFilter['setupTypes']

  const dirs = p.get('directions')
  if (dirs) filter.directions = dirs.split(',') as ScannerFilter['directions']

  const minMag = p.get('minMagnitude')
  if (minMag) filter.minMagnitudePct = parseFloat(minMag)

  const maxMag = p.get('maxMagnitude')
  if (maxMag) filter.maxMagnitudePct = parseFloat(maxMag)

  if (p.get('inForceOnly') === 'true') filter.inForceOnly = true

  const sortBy = (p.get('sortBy') ?? 'detectedAt') as SortableColumn
  const sortDir = (p.get('sortDir') ?? 'desc') as 'asc' | 'desc'
  const page = parseInt(p.get('page') ?? '1')
  const pageSize = Math.min(parseInt(p.get('pageSize') ?? '100'), 500)

  const where = buildWhereClause(filter)

  // Sector filter via join
  const sectors = p.get('sectors')
  let tickerIds: string[] | undefined
  if (sectors) {
    const sectorList = sectors.split(',')
    const tickers = await prisma.ticker.findMany({
      where: { sector: { in: sectorList } },
      select: { id: true },
    })
    tickerIds = tickers.map((t) => t.id)
    if (!tickerIds.length) {
      return NextResponse.json({ setups: [], total: 0, page, pageSize, totalPages: 0 })
    }
  }

  if (tickerIds) where.tickerId = { in: tickerIds }

  const orderBy = toOrderBy(sortBy, sortDir)

  const [total, setups] = await Promise.all([
    prisma.setup.count({ where }),
    prisma.setup.findMany({
      where,
      include: {
        ticker: { select: { id: true, name: true, sector: true, industry: true } },
      },
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ])

  return NextResponse.json({
    setups,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  })
}
