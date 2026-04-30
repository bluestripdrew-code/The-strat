'use client'

import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2, List } from 'lucide-react'
import Link from 'next/link'

interface Watchlist {
  id: number
  name: string
  description?: string
  isAlgo: boolean
  tickers: { ticker: { id: string; name: string; sector: string | null } }[]
}

export default function WatchlistPage() {
  const [showCreate, setShowCreate] = useState(false)
  const [newName, setNewName] = useState('')
  const [newTickers, setNewTickers] = useState('')
  const qc = useQueryClient()

  const { data } = useQuery({
    queryKey: ['watchlists'],
    queryFn: () => fetch('/api/watchlists').then((r) => r.json()),
  })

  const watchlists: Watchlist[] = data?.watchlists ?? []

  const create = async () => {
    if (!newName.trim()) return
    const tickers = newTickers.split(/[\s,]+/).map((t) => t.trim().toUpperCase()).filter(Boolean)
    await fetch('/api/watchlists', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName, tickers }),
    })
    await qc.invalidateQueries({ queryKey: ['watchlists'] })
    setShowCreate(false)
    setNewName('')
    setNewTickers('')
  }

  const deleteWL = async (id: number) => {
    await fetch(`/api/watchlists/${id}`, { method: 'DELETE' })
    await qc.invalidateQueries({ queryKey: ['watchlists'] })
  }

  return (
    <div className="flex flex-col h-full overflow-auto">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-border">
        <div>
          <h1 className="text-lg font-bold">Watchlists</h1>
          <p className="text-xs text-muted-foreground">Custom ticker lists for scanning</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
        >
          <Plus className="w-3.5 h-3.5" />
          New Watchlist
        </button>
      </div>

      {showCreate && (
        <div className="mx-4 mt-4 p-4 border border-border rounded-xl bg-card space-y-3">
          <h3 className="text-sm font-semibold">Create Watchlist</h3>
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Name…"
            className="w-full px-3 py-2 text-sm bg-input border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-ring"
          />
          <textarea
            value={newTickers}
            onChange={(e) => setNewTickers(e.target.value)}
            placeholder="Tickers (comma or space separated): AAPL, MSFT, TSLA…"
            rows={3}
            className="w-full px-3 py-2 text-sm bg-input border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-ring resize-none font-mono"
          />
          <div className="flex justify-end gap-2">
            <button onClick={() => setShowCreate(false)} className="text-xs text-muted-foreground hover:text-foreground">
              Cancel
            </button>
            <button onClick={create} className="px-4 py-1.5 text-xs bg-primary text-primary-foreground rounded-md">
              Create
            </button>
          </div>
        </div>
      )}

      <div className="p-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {watchlists.map((wl) => (
          <div key={wl.id} className="bg-card border border-border rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <List className="w-4 h-4 text-muted-foreground" />
                  <h3 className="text-sm font-semibold">{wl.name}</h3>
                  {wl.isAlgo && (
                    <span className="text-[10px] bg-primary/15 text-primary px-1.5 py-0.5 rounded">ALGO</span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">{wl.tickers.length} tickers</p>
              </div>
              <div className="flex gap-1">
                <Link
                  href={`/scanner?watchlist=${wl.id}`}
                  className="text-xs px-2 py-1 rounded border border-border text-muted-foreground hover:text-foreground"
                >
                  Scan
                </Link>
                <button onClick={() => deleteWL(wl.id)} className="p-1 text-muted-foreground hover:text-red-400">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1">
              {wl.tickers.slice(0, 12).map(({ ticker }) => (
                <span key={ticker.id} className="text-[10px] bg-secondary px-1.5 py-0.5 rounded font-mono">
                  {ticker.id}
                </span>
              ))}
              {wl.tickers.length > 12 && (
                <span className="text-[10px] text-muted-foreground">+{wl.tickers.length - 12} more</span>
              )}
            </div>
          </div>
        ))}

        {!watchlists.length && (
          <div className="col-span-full flex flex-col items-center justify-center h-40 text-muted-foreground gap-2">
            <List className="w-8 h-8 opacity-30" />
            <p className="text-sm">No watchlists yet</p>
          </div>
        )}
      </div>
    </div>
  )
}
