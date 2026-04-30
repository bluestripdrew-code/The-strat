import type { RawCandle, CandleType, ClassifiedCandle } from './types'

export function classifyCandle(current: RawCandle, prev: RawCandle): ClassifiedCandle {
  const higherHigh = current.high > prev.high
  const lowerLow = current.low < prev.low

  let candleType: CandleType

  if (higherHigh && lowerLow) {
    candleType = '3'
  } else if (higherHigh && !lowerLow) {
    candleType = '2U'
  } else if (!higherHigh && lowerLow) {
    candleType = '2D'
  } else {
    candleType = '1'
  }

  return {
    ...current,
    candleType,
    prevHigh: prev.high,
    prevLow: prev.low,
  }
}

export function classifySeries(candles: RawCandle[]): (ClassifiedCandle | null)[] {
  return candles.map((candle, i) => {
    if (i === 0) return null
    return classifyCandle(candle, candles[i - 1])
  })
}

export function getLatestClassified(
  candles: RawCandle[]
): ClassifiedCandle | null {
  if (candles.length < 2) return null
  return classifyCandle(candles[candles.length - 1], candles[candles.length - 2])
}

export function candleTypeToDirection(type: CandleType): 'bullish' | 'bearish' | 'neutral' {
  if (type === '2U') return 'bullish'
  if (type === '2D') return 'bearish'
  return 'neutral'
}

export function computeATR(candles: RawCandle[], period = 14): number {
  if (candles.length < period + 1) return 0

  const trValues: number[] = []
  for (let i = 1; i < candles.length; i++) {
    const c = candles[i]
    const prevClose = candles[i - 1].close
    const tr = Math.max(
      c.high - c.low,
      Math.abs(c.high - prevClose),
      Math.abs(c.low - prevClose)
    )
    trValues.push(tr)
  }

  const recent = trValues.slice(-period)
  return recent.reduce((sum, v) => sum + v, 0) / recent.length
}
