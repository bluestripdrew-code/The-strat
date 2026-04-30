'use client'

import { Settings2 } from 'lucide-react'
import { useScannerStore } from '@/store/scanner-store'
import { useState } from 'react'
import { cn } from '@/lib/utils/cn'

export default function ColumnManager() {
  const { columns, toggleColumn } = useScannerStore()
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md border border-border text-muted-foreground hover:text-foreground hover:border-border/80 transition-colors"
      >
        <Settings2 className="w-3.5 h-3.5" />
        Columns
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-8 z-20 w-48 bg-card border border-border rounded-lg shadow-xl p-2">
            {columns.map((col) => (
              <button
                key={col.key}
                onClick={() => toggleColumn(col.key)}
                className={cn(
                  'flex items-center gap-2 w-full px-2 py-1.5 rounded text-xs text-left transition-colors',
                  col.visible ? 'text-foreground hover:bg-accent' : 'text-muted-foreground hover:bg-accent'
                )}
              >
                <span className={cn(
                  'flex-shrink-0 w-3.5 h-3.5 rounded border',
                  col.visible ? 'bg-primary border-primary' : 'border-border'
                )}>
                  {col.visible && (
                    <svg viewBox="0 0 12 12" className="w-full h-full text-white" fill="none">
                      <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  )}
                </span>
                {col.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
