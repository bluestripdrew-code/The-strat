import Sidebar from '@/components/layout/Sidebar'
import Topbar from '@/components/layout/Topbar'
import AlertBanner from '@/components/layout/AlertBanner'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0">
        <Topbar />
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
      <AlertBanner />
    </div>
  )
}
