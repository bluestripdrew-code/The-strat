'use client'

import { useState } from 'react'
import { Save } from 'lucide-react'
import { useScannerStore } from '@/store/scanner-store'
import { useQueryClient } from '@tanstack/react-query'

export default function SaveViewDialog() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)
  const { filters, columns, sortBy, sortDir } = useScannerStore()
  const qc = useQueryClient()

  const save = async () => {
    if (!name.trim()) return
    setSaving(true)
    try {
      await fetch('/api/views', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, filters, columns, sortBy, sortDir }),
      })
      await qc.invalidateQueries({ queryKey: ['views'] })
      setOpen(false)
      setName('')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md border border-border text-muted-foreground hover:text-foreground transition-colors"
      >
        <Save className="w-3.5 h-3.5" />
        Save View
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="bg-card border border-border rounded-xl p-6 w-80 shadow-2xl">
            <h3 className="text-sm font-semibold mb-4">Save Scanner View</h3>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && save()}
              placeholder="View name…"
              className="w-full px-3 py-2 text-sm bg-input border border-border rounded-md mb-4 focus:outline-none focus:ring-1 focus:ring-ring"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setOpen(false)}
                className="px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground"
              >
                Cancel
              </button>
              <button
                onClick={save}
                disabled={!name.trim() || saving}
                className="px-4 py-1.5 text-xs bg-primary text-primary-foreground rounded-md disabled:opacity-50"
              >
                {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
