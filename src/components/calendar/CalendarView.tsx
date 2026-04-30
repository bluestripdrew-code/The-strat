'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameMonth, isToday, formatISO } from 'date-fns'
import { cn } from '@/lib/utils/cn'

export default function CalendarView() {
  const [currentMonth, setCurrentMonth] = useState(new Date())

  const from = formatISO(startOfMonth(currentMonth), { representation: 'date' })
  const to = formatISO(endOfMonth(currentMonth), { representation: 'date' })

  const { data } = useQuery({
    queryKey: ['calendar-setups', from, to],
    queryFn: () =>
      fetch(`/api/scanner?from=${from}&to=${to}&pageSize=500`)
        .then((r) => r.json()),
  })

  const setups = data?.setups ?? []

  // Group setups by date
  const byDate = new Map<string, { bull: number; bear: number; total: number }>()
  for (const s of setups) {
    const dateKey = new Date(s.detectedAt).toISOString().split('T')[0]
    const existing = byDate.get(dateKey) ?? { bull: 0, bear: 0, total: 0 }
    byDate.set(dateKey, {
      bull: existing.bull + (s.direction === 'bullish' ? 1 : 0),
      bear: existing.bear + (s.direction === 'bearish' ? 1 : 0),
      total: existing.total + 1,
    })
  }

  const days = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth),
  })

  const startPad = getDay(startOfMonth(currentMonth))
  const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  return (
    <div className="p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setCurrentMonth((d) => new Date(d.getFullYear(), d.getMonth() - 1))}
          className="p-1.5 rounded hover:bg-accent"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <h2 className="text-sm font-semibold">{format(currentMonth, 'MMMM yyyy')}</h2>
        <button
          onClick={() => setCurrentMonth((d) => new Date(d.getFullYear(), d.getMonth() + 1))}
          className="p-1.5 rounded hover:bg-accent"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 mb-2">
        {WEEKDAYS.map((d) => (
          <div key={d} className="text-center text-[11px] text-muted-foreground font-semibold py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: startPad }).map((_, i) => (
          <div key={`pad-${i}`} />
        ))}
        {days.map((day) => {
          const key = formatISO(day, { representation: 'date' })
          const stats = byDate.get(key)

          return (
            <div
              key={key}
              className={cn(
                'rounded-lg p-2 min-h-16 border transition-colors',
                isToday(day)
                  ? 'border-primary/50 bg-primary/5'
                  : isSameMonth(day, currentMonth)
                    ? 'border-border hover:border-border/80 bg-card'
                    : 'border-transparent bg-transparent opacity-40'
              )}
            >
              <div className={cn(
                'text-xs font-semibold mb-1',
                isToday(day) ? 'text-primary' : 'text-muted-foreground'
              )}>
                {format(day, 'd')}
              </div>
              {stats && (
                <div className="space-y-0.5">
                  {stats.bull > 0 && (
                    <div className="text-[10px] text-green-400">▲{stats.bull}</div>
                  )}
                  {stats.bear > 0 && (
                    <div className="text-[10px] text-red-400">▼{stats.bear}</div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
