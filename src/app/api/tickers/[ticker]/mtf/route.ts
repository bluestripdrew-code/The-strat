import { NextRequest, NextResponse } from 'next/server'
import { candleStore } from '@/lib/market-data/candle-store'
import { computeInForce } from '@/lib/strat/in-force'
import { computeMTFAlignment } from '@/lib/strat/mtf-alignment'
import { TIMEFRAME_ORDER } from '@/lib/strat/types'
import type { Timeframe } from '@/lib/strat/types'

export async function GET(
  _req: NextRequest,
  { params }: { params: { ticker: string } }
) {
  const ticker = params.ticker.toUpperCase()
  const tfSnapshots = candleStore.getMTFSnapshots(ticker)

  const snapshot: Record<string, {
    type: string
    high: number
    low: number
    close: number
    open: number
    prevHigh: number
    prevLow: number
  }> = {}

  for (const [tf, candle] of tfSnapshots.entries()) {
    snapshot[tf] = {
      type: candle.candleType,
      high: candle.high,
      low: candle.low,
      close: candle.close,
      open: candle.open,
      prevHigh: candle.prevHigh,
      prevLow: candle.prevLow,
    }
  }

  const results: Record<Timeframe, {
    inForce: ReturnType<typeof computeInForce>
    mtfAlignment: ReturnType<typeof computeMTFAlignment>
  }> = {} as never

  for (const tf of TIMEFRAME_ORDER) {
    const latestCandle = tfSnapshots.get(tf)
    if (!latestCandle) continue

    const direction = latestCandle.candleType === '2U' ? 'bullish'
      : latestCandle.candleType === '2D' ? 'bearish' : 'neutral'

    results[tf] = {
      inForce: computeInForce(tfSnapshots, tf),
      mtfAlignment: computeMTFAlignment(tfSnapshots, direction),
    }
  }

  return NextResponse.json({ ticker, snapshot, analysis: results })
}
