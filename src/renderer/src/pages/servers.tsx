import { useState } from 'react'
import { Plus, Server, MoreHorizontal, Pencil, Trash2, Wifi, WifiOff } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog'
import { useAppStore } from '@/stores/app-store'
import { useServers, useDeleteServer } from '@/hooks/use-servers'
import { ServerFormDialog } from '@/components/servers/server-form-dialog'
import type { Server as ServerType } from '@/types'

// Skeleton component for server card
function ServerCardSkeleton() {
  return (
    <Card className="animate-pulse">
      <CardHeader className="flex flex-row items-start justify-between space-y-0">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-5 w-14 rounded-full" />
          </div>
          <Skeleton className="h-4 w-40" />
        </div>
        <Skeleton className="h-8 w-8 rounded" />
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-4 rounded-full" />
          <Skeleton className="h-4 w-20" />
        </div>
      </CardContent>
    </Card>
  )
}

// Full page skeleton
function ServersPageSkeleton() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-10 w-28 rounded-md" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <ServerCardSkeleton />
        <ServerCardSkeleton />
        <ServerCardSkeleton />
      </div>
    </div>
  )
}

export function ServersPage() {
  const [formOpen, setFormOpen] = useState(false)
  const [editServer, setEditServer] = useState<ServerType | null>(null)
  const [deleteServer, setDeleteServer] = useState<ServerType | null>(null)

  const { activeServerId, setActiveServer } = useAppStore()
  const { data: servers = [], isLoading } = useServers()
  const deleteMutation = useDeleteServer()

  const handleDelete = async () => {
    if (!deleteServer) return

    const result = await deleteMutation.mutateAsync(deleteServer.id)
    if (result.success) {
      toast.success(`Server "${deleteServer.name}" deleted`)
      if (activeServerId === deleteServer.id) {
        setActiveServer(null)
      }
    } else {
      toast.error('Failed to delete server')
    }
    setDeleteServer(null)
  }

  const handleEdit = (server: ServerType) => {
    setEditServer(server)
    setFormOpen(true)
  }

  const handleFormClose = () => {
    setFormOpen(false)
    setEditServer(null)
  }

  if (isLoading) {
    return <ServersPageSkeleton />
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">cPanel Servers</h2>
          <p className="text-sm text-muted-foreground">
            Manage your cPanel server connections
          </p>
        </div>
        <Button onClick={() => setFormOpen(true)} className="animate-scale-in">
          <Plus className="mr-2 h-4 w-4" />
          Add Server
        </Button>
      </div>

      {servers.length === 0 ? (
        <Card className="py-12 animate-fade-in">
          <CardContent className="flex flex-col items-center justify-center text-center">
            <Server className="mb-4 h-12 w-12 text-muted-foreground animate-bounce" />
            <h3 className="mb-2 text-lg font-semibold">No servers configured</h3>
            <p className="mb-4 text-sm text-muted-foreground">
              Add your first cPanel server to start managing email accounts
            </p>
            <Button onClick={() => setFormOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Server
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {servers.map((server, index) => (
            <Card
              key={server.id}
              className={`transition-all hover:shadow-md animate-slide-in-from-bottom ${activeServerId === server.id ? 'ring-2 ring-primary' : ''}`}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <CardHeader className="flex flex-row items-start justify-between space-y-0">
                <div className="space-y-1">
                  <CardTitle className="flex items-center gap-2">
                    {server.name}
                    {activeServerId === server.id && (
                      <Badge variant="secondary" className="text-xs">
                        Active
                      </Badge>
                    )}
                  </CardTitle>
                  <CardDescription>
                    {server.hostname}:{server.port}
                  </CardDescription>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setActiveServer(server.id)}>
                      <Wifi className="mr-2 h-4 w-4" />
                      Select
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleEdit(server)}>
                      <Pencil className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => setDeleteServer(server)}
                      className="text-destructive"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <span>User:</span>
                    <span className="font-medium text-foreground">{server.username}</span>
                  </div>
                </div>
                <div className="mt-4">
                  <Button
                    variant={activeServerId === server.id ? 'secondary' : 'default'}
                    size="sm"
                    className="w-full"
                    onClick={() => setActiveServer(server.id)}
                  >
                    {activeServerId === server.id ? (
                      <>
                        <WifiOff className="mr-2 h-4 w-4" />
                        Selected
                      </>
                    ) : (
                      <>
                        <Wifi className="mr-2 h-4 w-4" />
                        Select
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add/Edit Server Dialog */}
      <ServerFormDialog
        open={formOpen}
        onOpenChange={handleFormClose}
        server={editServer}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteServer} onOpenChange={() => setDeleteServer(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Server</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deleteServer?.name}"? This will also remove all
              saved credentials for this server.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
