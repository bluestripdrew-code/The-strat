import SectorDashboard from '@/components/sectors/SectorDashboard'

export default function SectorsPage() {
  return (
    <div className="flex flex-col h-full overflow-auto">
      <div className="px-4 py-2.5 border-b border-border">
        <h1 className="text-lg font-bold">Sector Stats</h1>
        <p className="text-xs text-muted-foreground">Active Strat setups grouped by sector</p>
      </div>
      <SectorDashboard />
    </div>
  )
}
