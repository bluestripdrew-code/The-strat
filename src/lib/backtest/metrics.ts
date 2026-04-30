export interface TradeForMetrics {
  pnlPct: number
  entryDate: Date
  exitDate?: Date
  outcome: 'win' | 'loss' | 'open'
}

export function computeMetrics(trades: TradeForMetrics[]) {
  const closed = trades.filter((t) => t.outcome !== 'open')
  if (!closed.length) {
    return {
      totalTrades: trades.length,
      winRate: 0,
      avgRR: 0,
      sharpeRatio: 0,
      maxDrawdownPct: 0,
      totalReturnPct: 0,
      tradesPerMonth: 0,
      bestTrade: 0,
      worstTrade: 0,
    }
  }

  const wins = closed.filter((t) => t.outcome === 'win')
  const winRate = wins.length / closed.length

  const pnls = closed.map((t) => t.pnlPct)
  const totalReturnPct = pnls.reduce((sum, p) => sum + p, 0)
  const avgRR = totalReturnPct / closed.length
  const bestTrade = Math.max(...pnls)
  const worstTrade = Math.min(...pnls)

  // Sharpe ratio (simplified, using 0 as risk-free rate)
  const mean = avgRR
  const variance = pnls.reduce((sum, p) => sum + Math.pow(p - mean, 2), 0) / pnls.length
  const stdDev = Math.sqrt(variance)
  const sharpeRatio = stdDev > 0 ? mean / stdDev : 0

  // Max drawdown from equity curve
  let peak = 0
  let equity = 0
  let maxDrawdown = 0
  for (const p of pnls) {
    equity += p
    if (equity > peak) peak = equity
    const dd = peak - equity
    if (dd > maxDrawdown) maxDrawdown = dd
  }

  // Trades per month
  const sorted = [...closed].sort(
    (a, b) => a.entryDate.getTime() - b.entryDate.getTime()
  )
  const firstDate = sorted[0]?.entryDate ?? new Date()
  const lastDate = sorted[sorted.length - 1]?.exitDate ?? new Date()
  const months = Math.max(1, (lastDate.getTime() - firstDate.getTime()) / (30 * 24 * 60 * 60 * 1000))
  const tradesPerMonth = closed.length / months

  return {
    totalTrades: trades.length,
    winRate,
    avgRR,
    sharpeRatio,
    maxDrawdownPct: maxDrawdown,
    totalReturnPct,
    tradesPerMonth,
    bestTrade,
    worstTrade,
  }
}
