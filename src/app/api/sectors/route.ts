import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db/client'

export async function GET() {
  const setups = await prisma.setup.findMany({
    where: { isActive: true },
    include: { ticker: { select: { id: true, sector: true } } },
  })

  const sectorMap = new Map<string, {
    setupCount: number
    bullishCount: number
    bearishCount: number
    neutralCount: number
    inForceCount: number
    tickers: Set<string>
  }>()

  for (const setup of setups) {
    const sector = setup.ticker.sector ?? 'Unknown'
    if (!sectorMap.has(sector)) {
      sectorMap.set(sector, {
        setupCount: 0, bullishCount: 0, bearishCount: 0,
        neutralCount: 0, inForceCount: 0, tickers: new Set(),
      })
    }
    const s = sectorMap.get(sector)!
    s.setupCount++
    if (setup.direction === 'bullish') s.bullishCount++
    else if (setup.direction === 'bearish') s.bearishCount++
    else s.neutralCount++
    if (setup.inForce) s.inForceCount++
    s.tickers.add(setup.ticker.id)
  }

  const sectors = Array.from(sectorMap.entries())
    .map(([name, data]) => ({
      name,
      setupCount: data.setupCount,
      bullishCount: data.bullishCount,
      bearishCount: data.bearishCount,
      neutralCount: data.neutralCount,
      inForceCount: data.inForceCount,
      topTickers: Array.from(data.tickers).slice(0, 5),
    }))
    .sort((a, b) => b.setupCount - a.setupCount)

  return NextResponse.json({ sectors })
}
