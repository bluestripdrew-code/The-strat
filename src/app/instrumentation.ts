export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { startScheduler } = await import('@/lib/scanner/scheduler')
    const { startPolygonWebSocket } = await import('@/lib/market-data/polygon-ws')

    try {
      await startPolygonWebSocket()
    } catch (err) {
      console.warn('[Instrumentation] Polygon WS failed to start:', err)
    }

    try {
      startScheduler()
    } catch (err) {
      console.warn('[Instrumentation] Scheduler failed to start:', err)
    }
  }
}
