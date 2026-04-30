import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/client'
import { classifySeries } from '@/lib/strat/candle-classifier'
import type { RawCandle, Timeframe } from '@/lib/strat/types'

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams
  const ticker = p.get('ticker')
  const timeframe = p.get('timeframe') as Timeframe | null
  const limit = Math.min(parseInt(p.get('limit') ?? '50'), 200)

  if (!ticker || !timeframe) {
    return NextResponse.json({ error: 'ticker and timeframe required' }, { status: 400 })
  }

  const rows = await prisma.candle.findMany({
    where: { tickerId: ticker, timeframe },
    orderBy: { openTime: 'desc' },
    take: limit,
  })

  const raws: RawCandle[] = rows.reverse().map((r) => ({
    tickerId: r.tickerId,
    timeframe: r.timeframe as Timeframe,
    openTime: r.openTime,
    closeTime: r.closeTime,
    open: r.open,
    high: r.high,
    low: r.low,
    close: r.close,
    volume: r.volume,
    vwap: r.vwap ?? undefined,
    isComplete: r.isComplete,
  }))

  const classified = classifySeries(raws)
  return NextResponse.json({ candles: classified })
}
