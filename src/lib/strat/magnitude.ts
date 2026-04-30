import type { ClassifiedCandle, Direction } from './types'

export function computeMagnitude(
  current: ClassifiedCandle,
  direction: Direction
): { magnitudePct: number; signalLevel: number } {
  if (direction === 'bullish') {
    const signalLevel = current.prevHigh
    const range = signalLevel - current.prevLow
    if (range <= 0) return { magnitudePct: 0, signalLevel }
    const progress = current.close - current.prevLow
    return {
      magnitudePct: Math.max(0, (progress / range) * 100),
      signalLevel,
    }
  }

  if (direction === 'bearish') {
    const signalLevel = current.prevLow
    const range = current.prevHigh - signalLevel
    if (range <= 0) return { magnitudePct: 0, signalLevel }
    const progress = current.prevHigh - current.close
    return {
      magnitudePct: Math.max(0, (progress / range) * 100),
      signalLevel,
    }
  }

  // Neutral / broadening
  return { magnitudePct: 0, signalLevel: 0 }
}

export function magnitudeLabel(pct: number): string {
  if (pct >= 100) return 'Triggered'
  if (pct >= 85) return 'Near Signal'
  if (pct >= 60) return 'Building'
  if (pct >= 30) return 'Early'
  return 'Initial'
}

export function magnitudeColor(pct: number): string {
  if (pct >= 100) return 'text-white bg-green-600'
  if (pct >= 85) return 'text-green-300'
  if (pct >= 60) return 'text-yellow-300'
  if (pct >= 30) return 'text-orange-300'
  return 'text-slate-400'
}
