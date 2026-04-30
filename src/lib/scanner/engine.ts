import type {
  Timeframe,
  StratSetup,
  ClassifiedCandle,
} from '@/lib/strat/types'
import { TIMEFRAME_ORDER } from '@/lib/strat/types'
import { classifySeries } from '@/lib/strat/candle-classifier'
import { detectCombosFromRaw } from '@/lib/strat/combo-detector'
import { classifySetup } from '@/lib/strat/setup-classifier'
import { computeInForce } from '@/lib/strat/in-force'
import { computeMagnitude } from '@/lib/strat/magnitude'
import { computeMTFAlignment } from '@/lib/strat/mtf-alignment'
import { computeATR } from '@/lib/strat/candle-classifier'
import { candleStore } from '@/lib/market-data/candle-store'
import { fetchAggregates, defaultLookback } from '@/lib/market-data/polygon-client'
import { upsertCandle } from '@/lib/db/queries/candles'
import { upsertSetup } from '@/lib/db/queries/setups'
import { createAlert } from '@/lib/db/queries/alerts'
import { sseEmitter } from '@/lib/sse/emitter'
import { ensureTickersExist } from '@/lib/market-data/ticker-universe'

export interface ScanResult {
  setups: StratSetup[]
  simultaneousBreaks: SimultaneousBreak[]
  scannedAt: Date
  tickersScanned: number
  errors: string[]
}

export interface SimultaneousBreak {
  tickerId: string
  timeframes: Timeframe[]
  comboString: string
  direction: string
  detectedAt: Date
}

const SIMULTANEOUS_THRESHOLD = 85

export async function primeCandles(
  tickers: string[],
  timeframes: Timeframe[]
): Promise<void> {
  await ensureTickersExist(tickers)

  // Free tier: 5 req/min = ~83ms between requests. Use small batches.
  const isFreeTier = process.env.POLYGON_TIER === 'free'
  const delay = isFreeTier ? 250 : 50

  for (const ticker of tickers) {
    for (const tf of timeframes) {
      if (candleStore.hasTicker(ticker, tf)) continue
      try {
        const { from, to } = defaultLookback(tf)
        const candles = await fetchAggregates(ticker, tf, from, to)
        if (candles.length >= 2) {
          candleStore.set(ticker, tf, candles)

          // Persist to DB in background
          for (const c of candles) {
            await upsertCandle({ ...c, timeframe: String(tf) })
          }
        }
      } catch (err) {
        console.warn(`[Engine] Prime failed ${ticker}/${tf}:`, err)
      }
      await sleep(delay)
    }
  }
}

export async function runScan(
  tickers: string[],
  timeframes: Timeframe[] = ['daily', 'weekly', 'monthly']
): Promise<ScanResult> {
  const result: ScanResult = {
    setups: [],
    simultaneousBreaks: [],
    scannedAt: new Date(),
    tickersScanned: 0,
    errors: [],
  }

  for (const ticker of tickers) {
    const tfBreaks: Timeframe[] = []
    const tfCombos: string[] = []

    for (const tf of timeframes) {
      try {
        const raw = candleStore.getRaw(ticker, tf)
        if (raw.length < 2) continue

        const classified = classifySeries(raw).filter(
          (c): c is ClassifiedCandle => c !== null
        )
        if (!classified.length) continue

        const combos = detectCombosFromRaw(classified)
        if (!combos.length) continue

        const combo = combos[0]
        const { setupType, direction } = classifySetup(combo)
        const currentCandle = classified[classified.length - 1]

        const tfSnapshots = candleStore.getMTFSnapshots(ticker)
        const inForceCtx = computeInForce(tfSnapshots, tf)
        const mtfAlignment = computeMTFAlignment(tfSnapshots, direction)
        const { magnitudePct, signalLevel } = computeMagnitude(currentCandle, direction)
        const atr = computeATR(raw)

        const setup: StratSetup = {
          tickerId: ticker,
          timeframe: tf,
          detectedAt: new Date(),
          candleOpenTime: currentCandle.openTime,
          combo,
          setupType,
          direction,
          magnitudePct,
          signalLevel,
          currentPrice: currentCandle.close,
          atr,
          inForce: inForceCtx.isInForce,
          inForceTimeframe: inForceCtx.qualifyingTimeframe,
          mtfAlignment,
        }

        result.setups.push(setup)

        // Persist
        await upsertSetup({
          tickerId: ticker,
          timeframe: String(tf),
          candleOpenTime: currentCandle.openTime,
          comboString: combo.comboString,
          setupType,
          direction,
          candleType: combo.currentType,
          magnitudePct,
          signalLevel,
          currentPrice: currentCandle.close,
          inForce: inForceCtx.isInForce,
          inForceTimeframe: inForceCtx.qualifyingTimeframe,
          mtfAlignment: JSON.stringify(mtfAlignment.snapshot),
          atrValue: atr,
        })

        // Track near-signal TFs for simultaneous break detection
        if (magnitudePct >= SIMULTANEOUS_THRESHOLD) {
          tfBreaks.push(tf)
          tfCombos.push(combo.comboString)
        }

        // Emit SSE update
        sseEmitter.emit('setup_update', setup)

      } catch (err) {
        result.errors.push(`${ticker}/${tf}: ${String(err)}`)
      }
    }

    // Simultaneous break detection
    if (tfBreaks.length >= 2) {
      const simBreak: SimultaneousBreak = {
        tickerId: ticker,
        timeframes: tfBreaks,
        comboString: tfCombos[0] ?? '',
        direction: result.setups.find((s) => s.tickerId === ticker)?.direction ?? 'neutral',
        detectedAt: new Date(),
      }
      result.simultaneousBreaks.push(simBreak)

      const alertMsg = `${ticker}: Simultaneous ${simBreak.direction} setup on ${tfBreaks.join(', ')}`
      await createAlert({
        tickerId: ticker,
        timeframe: tfBreaks[0],
        alertType: 'simultaneous_break',
        message: alertMsg,
        severity: 'high',
        metadata: JSON.stringify(simBreak),
      })

      sseEmitter.emit('alert', {
        id: Date.now(),
        tickerId: ticker,
        timeframe: tfBreaks[0],
        alertType: 'simultaneous_break',
        message: alertMsg,
        severity: 'high',
        triggeredAt: new Date(),
      })
    }

    result.tickersScanned++
  }

  return result
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
