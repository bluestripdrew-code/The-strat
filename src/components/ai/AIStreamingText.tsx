'use client'

import { useEffect, useRef, useState } from 'react'

interface AIStreamingTextProps {
  setupId: number | null
  onDone?: () => void
}

export default function AIStreamingText({ setupId, onDone }: AIStreamingTextProps) {
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    if (!setupId) return

    setText('')
    setError(null)
    setLoading(true)

    const ctrl = new AbortController()
    abortRef.current = ctrl

    fetch('/api/ai/explain', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ setupId }),
      signal: ctrl.signal,
    }).then(async (res) => {
      if (!res.ok) {
        const t = await res.text()
        throw new Error(t)
      }

      const reader = res.body!.getReader()
      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value)
        const lines = chunk.split('\n')

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          const payload = line.slice(6)
          if (payload === '[DONE]') {
            setLoading(false)
            onDone?.()
            return
          }
          try {
            const { text: t, error: e } = JSON.parse(payload)
            if (e) throw new Error(e)
            if (t) setText((prev) => prev + t)
          } catch { /* ignore malformed */ }
        }
      }
      setLoading(false)
    }).catch((err) => {
      if (err.name !== 'AbortError') {
        setError(err.message)
      }
      setLoading(false)
    })

    return () => ctrl.abort()
  }, [setupId, onDone])

  if (error) {
    return (
      <div className="text-xs text-red-400 p-3 bg-red-500/10 rounded-lg">
        {error}
      </div>
    )
  }

  if (!text && loading) {
    return (
      <div className="flex items-center gap-2 text-xs text-muted-foreground py-4">
        <div className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
        Analyzing setup…
      </div>
    )
  }

  return (
    <div className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
      {text}
      {loading && <span className="animate-pulse">▌</span>}
    </div>
  )
}
