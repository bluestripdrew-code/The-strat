import type { ClassifiedCandle, DetectedCombo } from './types'

export function detectCombos(candles: (ClassifiedCandle | null)[]): DetectedCombo[] {
  const classified = candles.filter((c): c is ClassifiedCandle => c !== null && c.isComplete)
  if (classified.length < 2) return []

  const results: DetectedCombo[] = []
  const last = classified[classified.length - 1]
  const prev1 = classified[classified.length - 2]

  results.push({
    sequence: [prev1.candleType, last.candleType],
    comboString: `${prev1.candleType}-${last.candleType}`,
    length: 2,
    currentType: last.candleType,
    prevType: prev1.candleType,
  })

  if (classified.length >= 3) {
    const prev2 = classified[classified.length - 3]
    results.push({
      sequence: [prev2.candleType, prev1.candleType, last.candleType],
      comboString: `${prev2.candleType}-${prev1.candleType}-${last.candleType}`,
      length: 3,
      currentType: last.candleType,
      prevType: prev1.candleType,
    })
  }

  return results
}

export function detectCombosFromRaw(classified: ClassifiedCandle[]): DetectedCombo[] {
  if (classified.length < 2) return []

  const results: DetectedCombo[] = []
  const last = classified[classified.length - 1]
  const prev1 = classified[classified.length - 2]

  results.push({
    sequence: [prev1.candleType, last.candleType],
    comboString: `${prev1.candleType}-${last.candleType}`,
    length: 2,
    currentType: last.candleType,
    prevType: prev1.candleType,
  })

  if (classified.length >= 3) {
    const prev2 = classified[classified.length - 3]
    results.push({
      sequence: [prev2.candleType, prev1.candleType, last.candleType],
      comboString: `${prev2.candleType}-${prev1.candleType}-${last.candleType}`,
      length: 3,
      currentType: last.candleType,
      prevType: prev1.candleType,
    })
  }

  return results
}

export function primaryCombo(combos: DetectedCombo[]): DetectedCombo | null {
  return combos[0] ?? null
}
