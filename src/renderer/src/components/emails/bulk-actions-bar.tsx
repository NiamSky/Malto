import { useState } from 'react'
import {
  Loader2,
  Trash2,
  PlayCircle,
  PauseCircle,
  AlertTriangle
} from 'lucide-react'
import { toast } from 'sonner'

import { EmailAccount } from '@/types/email'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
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

interface BulkActionsBarProps {
  selectedEmails: EmailAccount[]
  serverId: string
  onSuccess: () => void
}

export function BulkActionsBar({ selectedEmails, serverId, onSuccess }: BulkActionsBarProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [action, setAction] = useState<'suspend' | 'unsuspend' | 'delete' | null>(null)
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false)

  const activeCount = selectedEmails.filter((e) => !e.suspended).length
  const suspendedCount = selectedEmails.filter((e) => e.suspended).length

  const handleBulkAction = async () => {
    if (!action) return

    setIsLoading(true)
    try {
      const emailsData = selectedEmails.map((e) => ({ email: e.email, domain: e.domain }))
      let result

      switch (action) {
        case 'suspend':
          result = await window.api.cpanel.bulkSuspendEmails(serverId, emailsData)
          break
        case 'unsuspend':
          result = await window.api.cpanel.bulkUnsuspendEmails(serverId, emailsData)
          break
        case 'delete':
          result = await window.api.cpanel.bulkDeleteEmails(serverId, emailsData)
          break
      }

      if (result?.success && result.data) {
        const successCount = result.data.filter((r) => r.success).length
        const failCount = result.data.filter((r) => !r.success).length

        if (failCount === 0) {
          toast.success(
            action === 'suspend'
              ? `${successCount} email(s) suspended`
              : action === 'unsuspend'
                ? `${successCount} email(s) unsuspended`
                : `${successCount} email(s) deleted`
          )
        } else {
          toast.warning(`${successCount} succeeded, ${failCount} failed`)
        }
        onSuccess()
      } else {
        const errorMessage = typeof result?.error === 'string' 
          ? result.error 
          : result?.error?.message || 'Bulk action failed'
        toast.error(errorMessage)
      }
    } catch {
      toast.error('Bulk action failed')
    } finally {
      setIsLoading(false)
      setConfirmDialogOpen(false)
      setAction(null)
    }
  }

  const openConfirmDialog = (selectedAction: 'suspend' | 'unsuspend' | 'delete') => {
    setAction(selectedAction)
    setConfirmDialogOpen(true)
  }

  const getActionDescription = () => {
    switch (action) {
      case 'suspend':
        return `This will suspend ${selectedEmails.length} email account(s). Users won't be able to send or receive emails.`
      case 'unsuspend':
        return `This will unsuspend ${selectedEmails.length} email account(s). Users will be able to send and receive emails again.`
      case 'delete':
        return `This will permanently delete ${selectedEmails.length} email account(s) including all their emails and data. This action cannot be undone.`
      default:
        return ''
    }
  }

  return (
    <>
      <Card className="border-primary bg-primary/5 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium">
              {selectedEmails.length} email(s) selected
            </span>
            <span className="text-xs text-muted-foreground">
              ({activeCount} active, {suspendedCount} suspended)
            </span>
          </div>

          <div className="flex items-center gap-2">
            {activeCount > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => openConfirmDialog('suspend')}
                disabled={isLoading}
              >
                <PauseCircle className="mr-2 h-4 w-4" />
                Suspend Active ({activeCount})
              </Button>
            )}

            {suspendedCount > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => openConfirmDialog('unsuspend')}
                disabled={isLoading}
              >
                <PlayCircle className="mr-2 h-4 w-4" />
                Unsuspend ({suspendedCount})
              </Button>
            )}

            <Button
              variant="destructive"
              size="sm"
              onClick={() => openConfirmDialog('delete')}
              disabled={isLoading}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete All
            </Button>
          </div>
        </div>
      </Card>

      <AlertDialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              {action === 'delete' ? (
                <AlertTriangle className="h-5 w-5 text-destructive" />
              ) : action === 'suspend' ? (
                <PauseCircle className="h-5 w-5 text-yellow-500" />
              ) : (
                <PlayCircle className="h-5 w-5 text-green-500" />
              )}
              Confirm{' '}
              {action === 'suspend'
                ? 'Suspend'
                : action === 'unsuspend'
                  ? 'Unsuspend'
                  : 'Delete'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {getActionDescription()}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="max-h-40 overflow-y-auto rounded-md border p-2">
            <ul className="space-y-1 text-sm">
              {selectedEmails.map((email) => (
                <li key={email.email} className="font-mono">
                  {email.email}
                </li>
              ))}
            </ul>
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleBulkAction}
              disabled={isLoading}
              className={action === 'delete' ? 'bg-destructive hover:bg-destructive/90' : ''}
            >
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {action === 'suspend'
                ? 'Suspend All'
                : action === 'unsuspend'
                  ? 'Unsuspend All'
                  : 'Delete All'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
