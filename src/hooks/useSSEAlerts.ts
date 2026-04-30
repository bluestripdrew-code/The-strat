'use client'

import { useEffect, useRef } from 'react'
import { useAlertStore } from '@/store/alert-store'
import type { LiveAlert } from '@/lib/strat/types'

export function useSSEAlerts() {
  const { addAlert, setConnected } = useAlertStore()
  const esRef = useRef<EventSource | null>(null)

  useEffect(() => {
    let retryTimer: NodeJS.Timeout | null = null

    function connect() {
      if (esRef.current) {
        esRef.current.close()
      }

      const es = new EventSource('/api/alerts/stream')
      esRef.current = es

      es.addEventListener('connected', () => {
        setConnected(true)
      })

      const handleAlert = (e: MessageEvent) => {
        try {
          const alert: LiveAlert = JSON.parse(e.data)
          alert.triggeredAt = new Date(alert.triggeredAt)
          addAlert(alert)
        } catch {
          // ignore parse errors
        }
      }

      es.addEventListener('new_setup', handleAlert)
      es.addEventListener('signal_break', handleAlert)
      es.addEventListener('mtf_alignment', handleAlert)
      es.addEventListener('simultaneous_break', handleAlert)

      es.onerror = () => {
        setConnected(false)
        es.close()
        esRef.current = null
        // Reconnect after 5s
        retryTimer = setTimeout(connect, 5_000)
      }
    }

    connect()

    return () => {
      if (retryTimer) clearTimeout(retryTimer)
      esRef.current?.close()
      setConnected(false)
    }
  }, [addAlert, setConnected])
}
