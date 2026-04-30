import cron from 'node-cron'
import { runScan, primeCandles } from './engine'
import { getUniverse } from '@/lib/market-data/ticker-universe'
import { isMarketHours, isPreMarket } from '@/lib/utils/date'
import { TIMEFRAME_ORDER } from '@/lib/strat/types'

let isRunning = false

export function startScheduler() {
  console.log('[Scheduler] Starting...')

  // Every 5 minutes Mon-Fri: intraday scan during market hours
  cron.schedule('*/5 9-16 * * 1-5', async () => {
    if (isRunning || !isMarketHours()) return
    isRunning = true
    try {
      const tickers = await getUniverse('all')
      await runScan(tickers, ['daily', '60m', '30m', '15m'])
    } finally {
      isRunning = false
    }
  })

  // Every 30 minutes: daily/weekly/monthly refresh
  cron.schedule('*/30 * * * 1-5', async () => {
    if (isRunning) return
    isRunning = true
    try {
      const tickers = await getUniverse('sp500')
      await runScan(tickers, ['daily', 'weekly', 'monthly'])
    } finally {
      isRunning = false
    }
  })

  // Pre-market prime: 8:30 ET = 13:30 UTC (adjust as needed)
  cron.schedule('30 13 * * 1-5', async () => {
    console.log('[Scheduler] Pre-market prime starting...')
    const tickers = await getUniverse('all')
    await primeCandles(tickers, TIMEFRAME_ORDER)
    console.log('[Scheduler] Pre-market prime complete')
  })

  console.log('[Scheduler] Cron jobs registered')
}
