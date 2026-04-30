'use client'

import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'next/navigation'
import { useScannerStore } from '@/store/scanner-store'
import ScannerTable from '@/components/scanner/ScannerTable'
import ScannerToolbar from '@/components/scanner/ScannerToolbar'
import FilterPanel from '@/components/scanner/FilterPanel'
import AIExplainPanel from '@/components/ai/AIExplainPanel'

export default function SavedViewPage() {
  const { viewId } = useParams()
  const { loadView } = useScannerStore()

  const { data } = useQuery({
    queryKey: ['view', viewId],
    queryFn: () => fetch(`/api/views/${viewId}`).then((r) => r.json()),
    enabled: !!viewId,
  })

  useEffect(() => {
    if (data?.view) {
      try {
        loadView({
          id: data.view.id,
          name: data.view.name,
          filters: JSON.parse(data.view.filters),
          columns: JSON.parse(data.view.columns),
          sortBy: data.view.sortBy ?? 'detectedAt',
          sortDir: data.view.sortDir ?? 'desc',
        })
      } catch { /* ignore */ }
    }
  }, [data, loadView])

  return (
    <div className="flex h-full">
      <FilterPanel />
      <div className="flex flex-col flex-1 min-w-0 h-full">
        <ScannerToolbar />
        <div className="flex-1 overflow-hidden">
          <ScannerTable />
        </div>
      </div>
      <AIExplainPanel />
    </div>
  )
}
