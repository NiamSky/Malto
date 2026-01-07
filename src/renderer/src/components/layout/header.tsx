import { useLocation } from 'react-router-dom'
import { useAppStore } from '@/stores/app-store'
import { useServer } from '@/hooks/use-servers'
import { Badge } from '@/components/ui/badge'
import { ThemeToggle } from '@/components/theme-toggle'

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/servers': 'Servers',
  '/emails': 'Email Accounts',
  '/activity-log': 'Activity Log',
  '/settings': 'Settings'
}

export function Header() {
  const location = useLocation()
  const activeServerId = useAppStore((state) => state.activeServerId)
  const { data: activeServer } = useServer(activeServerId)

  const title = pageTitles[location.pathname] || 'Malto'

  return (
    <header className="flex h-14 items-center justify-between border-b bg-background px-6">
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-semibold">{title}</h1>
      </div>
      <div className="flex items-center gap-4">
        {activeServer && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Connected to</span>
            <Badge variant="secondary">{activeServer.name}</Badge>
          </div>
        )}
        <ThemeToggle />
      </div>
    </header>
  )
}
