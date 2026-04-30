import MTFChartGrid from '@/components/chart/MTFChartGrid'

interface Props {
  params: { ticker: string }
}

export default function ChartPage({ params }: Props) {
  const ticker = params.ticker.toUpperCase()

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-4 py-2.5 border-b border-border">
        <h1 className="text-lg font-bold">{ticker}</h1>
        <span className="text-xs text-muted-foreground">MTF Chart Grid</span>
      </div>
      <div className="flex-1 overflow-hidden">
        <MTFChartGrid ticker={ticker} />
      </div>
    </div>
  )
}
