import type { RawCandle, Timeframe } from '@/lib/strat/types'
import { POLYGON_TF_MAP } from '@/lib/utils/constants'
import { formatISO, subtractDays, subtractMonths } from '@/lib/utils/date'

const BASE = 'https://api.polygon.io'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function polygonFetch(path: string, params: Record<string, string> = {}): Promise<any> {
  const apiKey = process.env.POLYGON_API_KEY
  if (!apiKey) throw new Error('POLYGON_API_KEY not set')

  const url = new URL(`${BASE}${path}`)
  url.searchParams.set('apiKey', apiKey)
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v)
  }

  const res = await fetch(url.toString(), { next: { revalidate: 0 } })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Polygon API error ${res.status}: ${text}`)
  }
  return res.json()
}

export async function fetchAggregates(
  ticker: string,
  timeframe: Timeframe,
  from: Date,
  to: Date,
  limit = 200
): Promise<RawCandle[]> {
  const { multiplier, timespan } = POLYGON_TF_MAP[timeframe]
  const data = await polygonFetch(
    `/v2/aggs/ticker/${ticker}/range/${multiplier}/${timespan}/${formatISO(from)}/${formatISO(to)}`,
    { limit: String(limit), sort: 'asc', adjusted: 'true' }
  )

  if (!data.results?.length) return []

  return data.results.map((r: {
    t: number; o: number; h: number; l: number; c: number; v: number; vw?: number
  }, i: number) => ({
    tickerId: ticker,
    timeframe,
    openTime: new Date(r.t),
    closeTime: new Date(r.t + multiplierMs(timeframe)),
    open: r.o,
    high: r.h,
    low: r.l,
    close: r.c,
    volume: r.v,
    vwap: r.vw,
    isComplete: i < data.results.length - 1,
  }))
}

function multiplierMs(tf: Timeframe): number {
  const map: Record<Timeframe, number> = {
    monthly: 30 * 24 * 60 * 60 * 1000,
    weekly: 7 * 24 * 60 * 60 * 1000,
    daily: 24 * 60 * 60 * 1000,
    '60m': 60 * 60 * 1000,
    '30m': 30 * 60 * 1000,
    '15m': 15 * 60 * 1000,
  }
  return map[tf]
}

export function defaultLookback(timeframe: Timeframe): { from: Date; to: Date } {
  const to = new Date()
  const from =
    timeframe === 'monthly' ? subtractMonths(to, 36)
    : timeframe === 'weekly' ? subtractMonths(to, 12)
    : timeframe === 'daily' ? subtractDays(to, 90)
    : timeframe === '60m' ? subtractDays(to, 30)
    : timeframe === '30m' ? subtractDays(to, 15)
    : subtractDays(to, 10)
  return { from, to }
}

export async function fetchSnapshot(ticker: string): Promise<{
  ticker: string
  price: number
  volume: number
  open: number
  high: number
  low: number
} | null> {
  try {
    const data = await polygonFetch(
      `/v2/snapshot/locale/us/markets/stocks/tickers/${ticker}`
    )
    const snap = data.ticker
    if (!snap) return null
    return {
      ticker,
      price: snap.lastTrade?.p ?? snap.prevDay?.c ?? 0,
      volume: snap.day?.v ?? 0,
      open: snap.day?.o ?? 0,
      high: snap.day?.h ?? 0,
      low: snap.day?.l ?? 0,
    }
  } catch {
    return null
  }
}

export async function searchTickers(query: string, limit = 20): Promise<Array<{
  ticker: string
  name: string
  market: string
  type: string
}>> {
  const data = await polygonFetch('/v3/reference/tickers', {
    search: query,
    active: 'true',
    market: 'stocks',
    limit: String(limit),
  })
  return (data.results ?? []).map((r: { ticker: string; name: string; market: string; type: string }) => ({
    ticker: r.ticker,
    name: r.name,
    market: r.market,
    type: r.type,
  }))
}
