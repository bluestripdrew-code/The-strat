import type {
  ClassifiedCandle,
  Timeframe,
  InForceContext,
  Direction,
} from './types'
import { TIMEFRAME_ORDER } from './types'

export function computeInForce(
  tfSnapshots: Map<Timeframe, ClassifiedCandle>,
  targetTf: Timeframe
): InForceContext {
  const targetIndex = TIMEFRAME_ORDER.indexOf(targetTf)

  for (let i = 0; i < targetIndex; i++) {
    const higherTf = TIMEFRAME_ORDER[i]
    const candle = tfSnapshots.get(higherTf)
    if (!candle) continue

    if (candle.candleType === '2U') {
      return {
        isInForce: true,
        qualifyingTimeframe: higherTf,
        qualifyingType: '2U',
        direction: 'bullish',
        forceHighLevel: candle.prevHigh,
        forceLowLevel: candle.prevLow,
      }
    }

    if (candle.candleType === '2D') {
      return {
        isInForce: true,
        qualifyingTimeframe: higherTf,
        qualifyingType: '2D',
        direction: 'bearish',
        forceHighLevel: candle.prevHigh,
        forceLowLevel: candle.prevLow,
      }
    }

    if (candle.candleType === '3') {
      return {
        isInForce: true,
        qualifyingTimeframe: higherTf,
        qualifyingType: '3',
        direction: 'neutral',
        forceHighLevel: candle.prevHigh,
        forceLowLevel: candle.prevLow,
      }
    }
    // Type 1 (inside bar) does NOT put lower TFs in force — continue checking higher
  }

  return { isInForce: false }
}

export function isAlignedWithForce(
  setupDirection: Direction,
  forceContext: InForceContext
): boolean {
  if (!forceContext.isInForce) return false
  if (forceContext.direction === 'neutral') return true
  return setupDirection === forceContext.direction
}
