import type { Timeframe } from '@/lib/strat/types'
import { candleStore } from './candle-store'
import { sseEmitter } from '@/lib/sse/emitter'

let ws: import('ws').WebSocket | null = null
let reconnectTimer: NodeJS.Timeout | null = null
let isAuthenticated = false
const subscribedTickers = new Set<string>()

export async function startPolygonWebSocket(tickers: string[] = []) {
  const apiKey = process.env.POLYGON_API_KEY
  if (!apiKey) {
    console.warn('[PolygonWS] No API key — WebSocket disabled')
    return
  }

  try {
    const { WebSocket } = await import('ws')

    ws = new WebSocket('wss://socket.polygon.io/stocks')

    ws.on('open', () => {
      console.log('[PolygonWS] Connected')
      ws?.send(JSON.stringify({ action: 'auth', params: apiKey }))
    })

    ws.on('message', (data: Buffer) => {
      try {
        const messages = JSON.parse(data.toString())
        for (const msg of messages) {
          handleMessage(msg, tickers)
        }
      } catch {
        // ignore parse errors
      }
    })

    ws.on('close', () => {
      console.log('[PolygonWS] Disconnected — reconnecting in 5s')
      isAuthenticated = false
      reconnectTimer = setTimeout(() => startPolygonWebSocket(tickers), 5000)
    })

    ws.on('error', (err: Error) => {
      console.error('[PolygonWS] Error:', err.message)
    })
  } catch (err) {
    console.warn('[PolygonWS] Could not start:', err)
  }
}

function handleMessage(msg: {
  ev?: string
  status?: string
  sym?: string
  o?: number
  h?: number
  l?: number
  c?: number
  v?: number
  vw?: number
  s?: number
  e?: number
  a?: boolean
}, activeTickers: string[]) {
  if (msg.ev === 'status') {
    if (msg.status === 'auth_success') {
      isAuthenticated = true
      console.log('[PolygonWS] Authenticated')
      subscribeToTickers(activeTickers)
    }
    return
  }

  // AM = aggregate minute bar
  if (msg.ev === 'AM' && msg.sym) {
    const ticker = msg.sym
    const bar = {
      tickerId: ticker,
      timeframe: '1m' as Timeframe,
      openTime: new Date(msg.s ?? 0),
      closeTime: new Date(msg.e ?? 0),
      open: msg.o ?? 0,
      high: msg.h ?? 0,
      low: msg.l ?? 0,
      close: msg.c ?? 0,
      volume: msg.v ?? 0,
      vwap: msg.vw,
      isComplete: !!msg.a,
    }

    // Emit raw bar update for any listeners
    sseEmitter.emit('bar_update', { ticker, bar })
  }
}

function subscribeToTickers(tickers: string[]) {
  if (!ws || !isAuthenticated) return
  const newTickers = tickers.filter((t) => !subscribedTickers.has(t))
  if (!newTickers.length) return

  const params = newTickers.map((t) => `AM.${t}`).join(',')
  ws.send(JSON.stringify({ action: 'subscribe', params }))
  newTickers.forEach((t) => subscribedTickers.add(t))
  console.log(`[PolygonWS] Subscribed to ${newTickers.length} tickers`)
}

export function stopPolygonWebSocket() {
  if (reconnectTimer) clearTimeout(reconnectTimer)
  ws?.close()
  ws = null
}
