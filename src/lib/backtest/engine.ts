import { prisma } from '@/lib/db/client'
import { classifySeries } from '@/lib/strat/candle-classifier'
import { computeATR } from '@/lib/strat/candle-classifier'
import { detectCombosFromRaw } from '@/lib/strat/combo-detector'
import { classifySetup } from '@/lib/strat/setup-classifier'
import { calculateEntry, checkExit } from './trade-simulator'
import { computeMetrics } from './metrics'
import type { Timeframe, ClassifiedCandle } from '@/lib/strat/types'

export async function runBacktest(runId: number, params: Record<string, unknown>) {
  await prisma.backtestRun.update({ where: { id: runId }, data: { status: 'running' } })

  try {
    const startDate = new Date(params.startDate as string)
    const endDate = new Date(params.endDate as string)
    const universe = (params.universe as string) ?? 'sp500'
    const timeframes: Timeframe[] = (params.timeframes as Timeframe[]) ?? ['daily']
    const stopAtrMultiple = (params.stopAtrMultiple as number) ?? 1.5
    const riskRewardTarget = (params.riskRewardTarget as number) ?? 2
    const entryRule = (params.entryRule as 'on_signal' | 'on_open_next_bar') ?? 'on_signal'

    // Get tickers in universe
    const { getUniverse } = await import('@/lib/market-data/ticker-universe')
    const tickers = await getUniverse(universe as Parameters<typeof getUniverse>[0])
    const subset = tickers.slice(0, 50) // Limit for performance

    const tradesToInsert: {
      runId: number
      tickerId: string
      timeframe: string
      comboString: string
      setupType: string
      direction: string
      entryDate: Date
      entryPrice: number
      exitDate?: Date
      exitPrice?: number
      stopLoss?: number
      target?: number
      pnlPct?: number
      outcome?: string
    }[] = []

    for (const ticker of subset) {
      for (const tf of timeframes) {
        const dbCandles = await prisma.candle.findMany({
          where: {
            tickerId: ticker,
            timeframe: tf,
            openTime: { gte: startDate, lte: endDate },
            isComplete: true,
          },
          orderBy: { openTime: 'asc' },
        })

        if (dbCandles.length < 5) continue

        const raw = dbCandles.map((c) => ({
          tickerId: c.tickerId,
          timeframe: c.timeframe as Timeframe,
          openTime: c.openTime,
          closeTime: c.closeTime,
          open: c.open,
          high: c.high,
          low: c.low,
          close: c.close,
          volume: c.volume,
          vwap: c.vwap ?? undefined,
          isComplete: c.isComplete,
        }))

        const classified = classifySeries(raw).filter(
          (c): c is ClassifiedCandle => c !== null
        )

        // Roll through bars
        for (let i = 2; i < classified.length - 1; i++) {
          const window = classified.slice(0, i + 1)
          const combos = detectCombosFromRaw(window)
          if (!combos.length) continue

          const combo = combos[0]
          const { setupType, direction } = classifySetup(combo)
          if (direction === 'neutral') continue

          const atr = computeATR(raw.slice(0, i + 1))
          if (atr === 0) continue

          const currentCandle = classified[i]
          const entry = calculateEntry(
            currentCandle,
            direction as 'bullish' | 'bearish',
            atr,
            stopAtrMultiple,
            riskRewardTarget,
            entryRule
          )

          const futureCandles = classified.slice(i + 1, i + 20)
          const exit = checkExit(futureCandles, entry, direction as 'bullish' | 'bearish')

          tradesToInsert.push({
            runId,
            tickerId: ticker,
            timeframe: tf,
            comboString: combo.comboString,
            setupType,
            direction,
            entryDate: entry.entryDate,
            entryPrice: entry.entryPrice,
            exitDate: exit?.exitDate,
            exitPrice: exit?.exitPrice,
            stopLoss: entry.stopLoss,
            target: entry.target,
            pnlPct: exit?.pnlPct,
            outcome: exit?.outcome ?? 'open',
          })

          // Skip ahead after entering a trade
          if (exit) i += futureCandles.indexOf(classified.find((c) => c.openTime.getTime() === exit.exitDate.getTime())!) + 1 || 0
        }
      }
    }

    // Bulk insert trades
    if (tradesToInsert.length > 0) {
      await prisma.backtestTrade.createMany({ data: tradesToInsert })
    }

    // Compute metrics
    const metricInput = tradesToInsert.map((t) => ({
      pnlPct: t.pnlPct ?? 0,
      entryDate: t.entryDate,
      exitDate: t.exitDate,
      outcome: (t.outcome ?? 'open') as 'win' | 'loss' | 'open',
    }))

    const metrics = computeMetrics(metricInput)

    await prisma.backtestRun.update({
      where: { id: runId },
      data: {
        status: 'complete',
        completedAt: new Date(),
        totalTrades: metrics.totalTrades,
        winRate: metrics.winRate,
        avgRR: metrics.avgRR,
        sharpeRatio: metrics.sharpeRatio,
        maxDrawdown: metrics.maxDrawdownPct,
        totalReturn: metrics.totalReturnPct,
      },
    })
  } catch (err) {
    await prisma.backtestRun.update({
      where: { id: runId },
      data: { status: 'error' },
    })
    throw err
  }
}
