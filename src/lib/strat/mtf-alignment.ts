import type {
  ClassifiedCandle,
  Timeframe,
  MTFAlignment,
  MTFSnapshot,
  Direction,
} from './types'
import { TIMEFRAME_ORDER } from './types'

export function computeMTFAlignment(
  tfSnapshots: Map<Timeframe, ClassifiedCandle>,
  setupDirection: Direction
): MTFAlignment {
  const snapshot: MTFSnapshot = {}
  const alignedTimeframes: Timeframe[] = []

  for (const tf of TIMEFRAME_ORDER) {
    const candle = tfSnapshots.get(tf)
    if (!candle) continue
    snapshot[tf] = candle.candleType

    const candleDir =
      candle.candleType === '2U'
        ? 'bullish'
        : candle.candleType === '2D'
          ? 'bearish'
          : null

    if (candleDir === setupDirection) {
      alignedTimeframes.push(tf)
    }
  }

  const score = alignedTimeframes.length
  const isFullyAligned = score >= 3

  return { snapshot, alignedTimeframes, score, isFullyAligned }
}

export function mtfSnapshotString(snapshot: MTFSnapshot): string {
  return TIMEFRAME_ORDER.map((tf) => {
    const t = snapshot[tf]
    return t ? `${tf}:${t}` : null
  })
    .filter(Boolean)
    .join(' | ')
}
