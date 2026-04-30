import { prisma } from '../client'
import type { Timeframe } from '@/lib/strat/types'

export async function getCandles(
  tickerId: string,
  timeframe: Timeframe,
  limit = 20
) {
  return prisma.candle.findMany({
    where: { tickerId, timeframe },
    orderBy: { openTime: 'desc' },
    take: limit,
  })
}

export async function upsertCandle(data: {
  tickerId: string
  timeframe: string
  openTime: Date
  closeTime: Date
  open: number
  high: number
  low: number
  close: number
  volume: number
  vwap?: number
  candleType?: string
  isComplete: boolean
}) {
  return prisma.candle.upsert({
    where: {
      tickerId_timeframe_openTime: {
        tickerId: data.tickerId,
        timeframe: data.timeframe,
        openTime: data.openTime,
      },
    },
    create: data,
    update: {
      high: data.high,
      low: data.low,
      close: data.close,
      volume: data.volume,
      vwap: data.vwap,
      candleType: data.candleType,
      isComplete: data.isComplete,
    },
  })
}

export async function getLatestCandle(tickerId: string, timeframe: string) {
  return prisma.candle.findFirst({
    where: { tickerId, timeframe },
    orderBy: { openTime: 'desc' },
  })
}
