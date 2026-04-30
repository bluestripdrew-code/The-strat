import { NextRequest } from 'next/server'
import { sseEmitter } from '@/lib/sse/emitter'
import type { LiveAlert } from '@/lib/strat/types'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const encoder = new TextEncoder()
  let heartbeatTimer: NodeJS.Timeout | null = null

  const stream = new ReadableStream({
    start(controller) {
      const send = (event: string, data: unknown, id?: number) => {
        let msg = ''
        if (id != null) msg += `id: ${id}\n`
        msg += `event: ${event}\n`
        msg += `data: ${JSON.stringify(data)}\n\n`
        try {
          controller.enqueue(encoder.encode(msg))
        } catch {
          // client disconnected
        }
      }

      // Initial connection event
      send('connected', { ts: new Date().toISOString() })

      // Heartbeat
      heartbeatTimer = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(': heartbeat\n\n'))
        } catch {
          if (heartbeatTimer) clearInterval(heartbeatTimer)
        }
      }, 15_000)

      const onAlert = (alert: LiveAlert) => {
        send(alert.alertType, alert, alert.id)
      }

      const onSetupUpdate = (setup: unknown) => {
        send('setup_update', setup)
      }

      sseEmitter.on('alert', onAlert)
      sseEmitter.on('setup_update', onSetupUpdate)

      req.signal.addEventListener('abort', () => {
        if (heartbeatTimer) clearInterval(heartbeatTimer)
        sseEmitter.off('alert', onAlert)
        sseEmitter.off('setup_update', onSetupUpdate)
        try { controller.close() } catch { /* already closed */ }
      })
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  })
}
