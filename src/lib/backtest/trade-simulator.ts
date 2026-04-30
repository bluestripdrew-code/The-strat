import type { ClassifiedCandle } from '@/lib/strat/types'

export interface TradeEntry {
  entryPrice: number
  stopLoss: number
  target: number
  entryDate: Date
}

export interface TradeExit {
  exitPrice: number
  exitDate: Date
  outcome: 'win' | 'loss' | 'open'
  pnlPct: number
}

export function calculateEntry(
  candle: ClassifiedCandle,
  direction: 'bullish' | 'bearish',
  atr: number,
  stopAtrMultiple: number,
  riskRewardTarget: number,
  rule: 'on_signal' | 'on_open_next_bar' = 'on_signal'
): TradeEntry {
  const entryPrice = rule === 'on_signal' ? candle.close : candle.open
  const risk = atr * stopAtrMultiple

  const stopLoss = direction === 'bullish' ? entryPrice - risk : entryPrice + risk
  const target = direction === 'bullish'
    ? entryPrice + risk * riskRewardTarget
    : entryPrice - risk * riskRewardTarget

  return { entryPrice, stopLoss, target, entryDate: candle.openTime }
}

export function checkExit(
  candles: ClassifiedCandle[],
  entry: TradeEntry,
  direction: 'bullish' | 'bearish'
): TradeExit | null {
  for (const candle of candles) {
    if (direction === 'bullish') {
      if (candle.low <= entry.stopLoss) {
        const exitPrice = entry.stopLoss
        return {
          exitPrice,
          exitDate: candle.openTime,
          outcome: 'loss',
          pnlPct: ((exitPrice - entry.entryPrice) / entry.entryPrice) * 100,
        }
      }
      if (candle.high >= entry.target) {
        const exitPrice = entry.target
        return {
          exitPrice,
          exitDate: candle.openTime,
          outcome: 'win',
          pnlPct: ((exitPrice - entry.entryPrice) / entry.entryPrice) * 100,
        }
      }
    } else {
      if (candle.high >= entry.stopLoss) {
        const exitPrice = entry.stopLoss
        return {
          exitPrice,
          exitDate: candle.openTime,
          outcome: 'loss',
          pnlPct: ((entry.entryPrice - exitPrice) / entry.entryPrice) * 100,
        }
      }
      if (candle.low <= entry.target) {
        const exitPrice = entry.target
        return {
          exitPrice,
          exitDate: candle.openTime,
          outcome: 'win',
          pnlPct: ((entry.entryPrice - exitPrice) / entry.entryPrice) * 100,
        }
      }
    }
  }
  return null
}
