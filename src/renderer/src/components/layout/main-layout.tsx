import { Outlet } from 'react-router-dom'
import { AppSidebar } from './app-sidebar'
import { Header } from './header'
import { useAppStore } from '@/stores/app-store'
import { cn } from '@/lib/utils'

export function MainLayout() {
  const sidebarOpen = useAppStore((state) => state.sidebarOpen)

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AppSidebar />
      <div
        className={cn(
          'flex flex-1 flex-col overflow-hidden transition-all duration-300',
          sidebarOpen ? 'ml-64' : 'ml-16'
        )}
      >
        <Header />
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
