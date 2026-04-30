import { SP500_TICKERS, POPULAR_ETFS } from '@/lib/utils/constants'
import { prisma } from '@/lib/db/client'

export type UniverseName = 'sp500' | 'etf' | 'all' | `watchlist:${number}`

export async function getUniverse(name: UniverseName): Promise<string[]> {
  if (name === 'sp500') return SP500_TICKERS
  if (name === 'etf') return POPULAR_ETFS
  if (name === 'all') return [...SP500_TICKERS, ...POPULAR_ETFS]

  if (name.startsWith('watchlist:')) {
    const id = parseInt(name.split(':')[1])
    const wl = await prisma.watchlist.findUnique({
      where: { id },
      include: { tickers: { select: { tickerId: true }, orderBy: { sortOrder: 'asc' } } },
    })
    return wl?.tickers.map((t) => t.tickerId) ?? []
  }

  return SP500_TICKERS
}

export async function ensureTickersExist(tickers: string[]) {
  const existing = await prisma.ticker.findMany({
    where: { id: { in: tickers } },
    select: { id: true },
  })
  const existingIds = new Set(existing.map((t) => t.id))
  const missing = tickers.filter((t) => !existingIds.has(t))

  if (missing.length > 0) {
    const { SECTOR_MAP } = await import('@/lib/utils/constants')
    const sectorLookup = new Map<string, string>()
    for (const [sector, syms] of Object.entries(SECTOR_MAP)) {
      for (const sym of syms) sectorLookup.set(sym, sector)
    }

    for (const id of missing) {
      await prisma.ticker.upsert({
        where: { id },
        create: { id, name: id, sector: sectorLookup.get(id) ?? null, isActive: true },
        update: {},
      })
    }
  }
}
