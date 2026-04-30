import { NextRequest, NextResponse } from 'next/server'
import { runScan, primeCandles } from '@/lib/scanner/engine'
import { getUniverse } from '@/lib/market-data/ticker-universe'
import type { Timeframe } from '@/lib/strat/types'

export async function POST(req: NextRequest) {
  let body: { universe?: string; timeframes?: Timeframe[]; prime?: boolean } = {}
  try {
    body = await req.json()
  } catch {
    // empty body is fine
  }

  const universeName = (body.universe ?? 'sp500') as Parameters<typeof getUniverse>[0]
  const timeframes: Timeframe[] = body.timeframes ?? ['daily', 'weekly', 'monthly']

  try {
    const tickers = await getUniverse(universeName)

    if (body.prime) {
      await primeCandles(tickers, timeframes)
    }

    const result = await runScan(tickers, timeframes)

    return NextResponse.json({
      status: 'complete',
      tickersScanned: result.tickersScanned,
      setupsFound: result.setups.length,
      simultaneousBreaks: result.simultaneousBreaks.length,
      errors: result.errors.slice(0, 10),
      scannedAt: result.scannedAt,
    })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
