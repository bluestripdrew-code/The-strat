import CalendarView from '@/components/calendar/CalendarView'

export default function CalendarPage() {
  return (
    <div className="flex flex-col h-full overflow-auto">
      <div className="px-4 py-2.5 border-b border-border">
        <h1 className="text-lg font-bold">Calendar</h1>
        <p className="text-xs text-muted-foreground">Historical setup results by date</p>
      </div>
      <CalendarView />
    </div>
  )
}
