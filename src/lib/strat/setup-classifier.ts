import type { DetectedCombo, SetupCategory, Direction } from './types'

export function classifySetup(combo: DetectedCombo): {
  setupType: SetupCategory
  direction: Direction
} {
  const current = combo.currentType
  const prev = combo.prevType

  if (current === '3') {
    return { setupType: 'broadening', direction: 'neutral' }
  }

  if (prev === '1' && (current === '2U' || current === '2D')) {
    return {
      setupType: 'inside_out',
      direction: current === '2U' ? 'bullish' : 'bearish',
    }
  }

  if (
    (prev === '2D' && current === '2U') ||
    (prev === '2U' && current === '2D')
  ) {
    return {
      setupType: 'reversal',
      direction: current === '2U' ? 'bullish' : 'bearish',
    }
  }

  if (
    (prev === '2U' && current === '2U') ||
    (prev === '2D' && current === '2D') ||
    (prev === '3' && (current === '2U' || current === '2D'))
  ) {
    return {
      setupType: 'continuation',
      direction: current === '2U' ? 'bullish' : 'bearish',
    }
  }

  return {
    setupType: 'continuation',
    direction:
      current === '2U' ? 'bullish' : current === '2D' ? 'bearish' : 'neutral',
  }
}

export const SETUP_LABELS: Record<SetupCategory, string> = {
  reversal: 'Reversal',
  continuation: 'Continuation',
  broadening: 'Broadening',
  inside_out: 'Inside-Out',
}

export const SETUP_COLORS: Record<SetupCategory, string> = {
  reversal: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
  continuation: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
  broadening: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  inside_out: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
}
