import type { Timeframe, RawCandle, ClassifiedCandle } from '@/lib/strat/types'
import { TIMEFRAME_ORDER } from '@/lib/strat/types'
import { classifyCandle, classifySeries } from '@/lib/strat/candle-classifier'

type TickerTFKey = `${string}:${Timeframe}`

class CandleStore {
  private raw = new Map<TickerTFKey, RawCandle[]>()
  private classified = new Map<TickerTFKey, ClassifiedCandle[]>()
  private maxLen = 30

  private key(ticker: string, tf: Timeframe): TickerTFKey {
    return `${ticker}:${tf}`
  }

  set(ticker: string, tf: Timeframe, candles: RawCandle[]) {
    const k = this.key(ticker, tf)
    const sorted = [...candles].sort(
      (a, b) => new Date(a.openTime).getTime() - new Date(b.openTime).getTime()
    )
    this.raw.set(k, sorted.slice(-this.maxLen))
    this.reclassify(ticker, tf)
  }

  updateLatest(ticker: string, tf: Timeframe, bar: RawCandle) {
    const k = this.key(ticker, tf)
    const existing = this.raw.get(k) ?? []
    const idx = existing.findIndex(
      (c) => c.openTime.getTime() === bar.openTime.getTime()
    )
    if (idx >= 0) {
      existing[idx] = bar
    } else {
      existing.push(bar)
    }
    this.raw.set(k, existing.slice(-this.maxLen))
    this.reclassify(ticker, tf)
  }

  private reclassify(ticker: string, tf: Timeframe) {
    const k = this.key(ticker, tf)
    const raws = this.raw.get(k) ?? []
    const result = classifySeries(raws).filter(
      (c): c is ClassifiedCandle => c !== null
    )
    this.classified.set(k, result)
  }

  getClassified(ticker: string, tf: Timeframe): ClassifiedCandle[] {
    return this.classified.get(this.key(ticker, tf)) ?? []
  }

  getRaw(ticker: string, tf: Timeframe): RawCandle[] {
    return this.raw.get(this.key(ticker, tf)) ?? []
  }

  getLatestClassified(ticker: string, tf: Timeframe): ClassifiedCandle | null {
    const candles = this.getClassified(ticker, tf)
    return candles[candles.length - 1] ?? null
  }

  getMTFSnapshots(ticker: string): Map<Timeframe, ClassifiedCandle> {
    const map = new Map<Timeframe, ClassifiedCandle>()
    for (const tf of TIMEFRAME_ORDER) {
      const latest = this.getLatestClassified(ticker, tf)
      if (latest) map.set(tf, latest)
    }
    return map
  }

  hasTicker(ticker: string, tf: Timeframe): boolean {
    const k = this.key(ticker, tf)
    return (this.raw.get(k)?.length ?? 0) >= 2
  }

  allTickers(): string[] {
    const tickers = new Set<string>()
    for (const k of this.raw.keys()) {
      tickers.add(k.split(':')[0])
    }
    return Array.from(tickers)
  }
}

declare global {
  // eslint-disable-next-line no-var
  var __candleStore: CandleStore | undefined
}

export const candleStore: CandleStore =
  global.__candleStore ?? (global.__candleStore = new CandleStore())
