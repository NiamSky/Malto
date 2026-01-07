import { Link } from 'react-router-dom'
import { Mail, Server, HardDrive, AlertCircle, Plus, Upload, Download } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { useAppStore } from '@/stores/app-store'
import { useServers } from '@/hooks/use-servers'
import { useEmailAccounts, useDiskUsage } from '@/hooks/use-emails'
import { useActivityLogs } from '@/hooks/use-activity-log'
import { formatDistanceToNow } from 'date-fns'

// Skeleton Components for Dashboard
function StatsCardSkeleton() {
  return (
    <Card className="animate-pulse">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-4 rounded" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-8 w-24" />
      </CardContent>
    </Card>
  )
}

function QuickActionsSkeleton() {
  return (
    <Card className="animate-pulse">
      <CardHeader>
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-4 w-64" />
      </CardHeader>
      <CardContent className="flex flex-wrap gap-3">
        <Skeleton className="h-10 w-32 rounded-md" />
        <Skeleton className="h-10 w-28 rounded-md" />
        <Skeleton className="h-10 w-28 rounded-md" />
      </CardContent>
    </Card>
  )
}

function ActivitySkeleton() {
  return (
    <Card className="animate-pulse">
      <CardHeader>
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-4 w-48" />
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Skeleton className="h-6 w-24 rounded-full" />
                <Skeleton className="h-4 w-40" />
              </div>
              <Skeleton className="h-3 w-20" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid gap-4 md:grid-cols-3">
        <StatsCardSkeleton />
        <StatsCardSkeleton />
        <StatsCardSkeleton />
      </div>
      <QuickActionsSkeleton />
      <ActivitySkeleton />
    </div>
  )
}

export function DashboardPage() {
  const activeServerId = useAppStore((state) => state.activeServerId)
  const { data: servers = [], isLoading: loadingServers } = useServers()
  const { data: emails = [], isLoading: loadingEmails } = useEmailAccounts(activeServerId)
  const { data: diskUsage, isLoading: loadingDisk } = useDiskUsage(activeServerId)
  const { data: activityData, isLoading: loadingActivity } = useActivityLogs({ limit: 5 })

  const suspendedCount = emails.filter((e) => e.suspended).length

  // Show full page skeleton when loading servers
  if (loadingServers) {
    return <DashboardSkeleton />
  }

  if (!activeServerId && servers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
        <Server className="mb-4 h-16 w-16 text-muted-foreground animate-bounce" />
        <h2 className="mb-2 text-2xl font-semibold">Welcome to Malto</h2>
        <p className="mb-6 text-center text-muted-foreground">
          Get started by adding your first cPanel server
        </p>
        <Button asChild className="animate-scale-in">
          <Link to="/servers">
            <Plus className="mr-2 h-4 w-4" />
            Add Server
          </Link>
        </Button>
      </div>
    )
  }

  if (!activeServerId && servers.length > 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
        <Mail className="mb-4 h-16 w-16 text-muted-foreground" />
        <h2 className="mb-2 text-2xl font-semibold">Select a Server</h2>
        <p className="mb-6 text-center text-muted-foreground">
          Choose a server from the sidebar to manage email accounts
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="transition-all hover:shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Email Accounts</CardTitle>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loadingEmails ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="text-2xl font-bold animate-scale-in">{emails.length}</div>
            )}
          </CardContent>
        </Card>

        <Card className="transition-all hover:shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Disk Usage</CardTitle>
            <HardDrive className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loadingDisk ? (
              <Skeleton className="h-8 w-32" />
            ) : diskUsage ? (
              <div className="text-2xl font-bold animate-scale-in">
                {diskUsage.used} MB
                <span className="ml-1 text-sm font-normal text-muted-foreground">
                  / {diskUsage.available || 'unlimited'}
                </span>
              </div>
            ) : (
              <div className="text-2xl font-bold">-</div>
            )}
          </CardContent>
        </Card>

        <Card className="transition-all hover:shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Suspended Accounts</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loadingEmails ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold animate-scale-in">{suspendedCount}</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common tasks for managing email accounts</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button asChild>
            <Link to="/emails">
              <Plus className="mr-2 h-4 w-4" />
              Create Email
            </Link>
          </Button>
          <Button variant="outline">
            <Upload className="mr-2 h-4 w-4" />
            Import CSV
          </Button>
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest actions performed on this server</CardDescription>
        </CardHeader>
        <CardContent>
          {loadingActivity ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
              ))}
            </div>
          ) : activityData?.logs.length === 0 ? (
            <p className="text-sm text-muted-foreground">No recent activity</p>
          ) : (
            <div className="space-y-4">
              {activityData?.logs.map((log) => (
                <div key={log.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Badge variant={log.status === 'success' ? 'default' : 'destructive'}>
                      {log.action.replace('_', ' ')}
                    </Badge>
                    <span className="text-sm">{log.target}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(log.timestamp), { addSuffix: true })}
                  </span>
                </div>
              ))}
            </div>
          )}
          {activityData && activityData.logs.length > 0 && (
            <div className="mt-4">
              <Button variant="link" asChild className="h-auto p-0">
                <Link to="/activity-log">View all activity →</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
