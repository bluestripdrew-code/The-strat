import ScannerTable from '@/components/scanner/ScannerTable'
import ScannerToolbar from '@/components/scanner/ScannerToolbar'
import FilterPanel from '@/components/scanner/FilterPanel'
import AIExplainPanel from '@/components/ai/AIExplainPanel'

export default function ScannerPage() {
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
