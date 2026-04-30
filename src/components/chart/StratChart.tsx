'use client'

import { useEffect, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import type { Timeframe } from '@/lib/strat/types'

interface StratChartProps {
  ticker: string
  timeframe: Timeframe
  height?: number
}

const CANDLE_COLORS: Record<string, { upColor: string; downColor: string; borderUpColor: string; borderDownColor: string }> = {
  '2U': { upColor: '#22c55e', downColor: '#22c55e', borderUpColor: '#16a34a', borderDownColor: '#16a34a' },
  '2D': { upColor: '#ef4444', downColor: '#ef4444', borderUpColor: '#dc2626', borderDownColor: '#dc2626' },
  '3':  { upColor: '#f59e0b', downColor: '#f59e0b', borderUpColor: '#d97706', borderDownColor: '#d97706' },
  '1':  { upColor: '#64748b', downColor: '#64748b', borderUpColor: '#475569', borderDownColor: '#475569' },
}

export default function StratChart({ ticker, timeframe, height = 200 }: StratChartProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<import('lightweight-charts').IChartApi | null>(null)
  const seriesRef = useRef<import('lightweight-charts').ISeriesApi<'Candlestick'> | null>(null)

  const { data } = useQuery({
    queryKey: ['candles', ticker, timeframe],
    queryFn: () =>
      fetch(`/api/candles?ticker=${ticker}&timeframe=${timeframe}&limit=100`)
        .then((r) => r.json()),
    staleTime: 60_000,
  })

  useEffect(() => {
    if (!containerRef.current) return

    import('lightweight-charts').then(({ createChart, CrosshairMode }) => {
      if (!containerRef.current) return

      const chart = createChart(containerRef.current, {
        width: containerRef.current.clientWidth,
        height,
        layout: {
          background: { color: 'transparent' },
          textColor: '#94a3b8',
        },
        grid: {
          vertLines: { color: '#1e293b' },
          horzLines: { color: '#1e293b' },
        },
        crosshair: { mode: CrosshairMode.Normal },
        rightPriceScale: {
          borderColor: '#1e293b',
          scaleMargins: { top: 0.1, bottom: 0.1 },
        },
        timeScale: {
          borderColor: '#1e293b',
          timeVisible: timeframe !== 'monthly' && timeframe !== 'weekly',
        },
      })

      const series = chart.addCandlestickSeries({
        upColor: '#22c55e',
        downColor: '#ef4444',
        borderUpColor: '#16a34a',
        borderDownColor: '#dc2626',
        wickUpColor: '#22c55e',
        wickDownColor: '#ef4444',
      })

      chartRef.current = chart
      seriesRef.current = series

      const resizeObserver = new ResizeObserver(() => {
        if (containerRef.current) {
          chart.applyOptions({ width: containerRef.current.clientWidth })
        }
      })
      resizeObserver.observe(containerRef.current)

      return () => {
        resizeObserver.disconnect()
        chart.remove()
        chartRef.current = null
        seriesRef.current = null
      }
    })
  }, [height, timeframe])

  useEffect(() => {
    if (!seriesRef.current || !data?.candles) return

    const candles = data.candles
      .filter((c: { time?: string | number; openTime?: string; open: number; high: number; low: number; close: number; candleType?: string }) => c && c.open)
      .map((c: { time?: string | number; openTime?: string; open: number; high: number; low: number; close: number; candleType?: string }) => {
        const time = Math.floor(new Date(c.openTime ?? c.time ?? 0).getTime() / 1000)
        return { time, open: c.open, high: c.high, low: c.low, close: c.close }
      })
      .sort((a: { time: number }, b: { time: number }) => a.time - b.time)

    if (candles.length > 0) {
      seriesRef.current.setData(candles)
      chartRef.current?.timeScale().fitContent()
    }
  }, [data])

  return (
    <div className="relative">
      <div ref={containerRef} style={{ height }} className="w-full" />
      {!data && (
        <div className="absolute inset-0 flex items-center justify-center text-xs text-muted-foreground">
          Loading {timeframe}…
        </div>
      )}
    </div>
  )
}
