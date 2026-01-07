import { useState } from 'react'
import { Loader2, Trash2, AlertTriangle } from 'lucide-react'
import { toast } from 'sonner'

import { EmailAccount } from '@/types/email'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog'

interface DeleteEmailDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  serverId: string
  email: EmailAccount
  onSuccess: () => void
}

export function DeleteEmailDialog({
  open,
  onOpenChange,
  serverId,
  email,
  onSuccess
}: DeleteEmailDialogProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [confirmEmail, setConfirmEmail] = useState('')

  const canDelete = confirmEmail === email.email

  const handleDelete = async () => {
    if (!canDelete) return

    setIsLoading(true)
    try {
      const result = await window.api.cpanel.deleteEmail(serverId, email.email, email.domain)

      if (result.success) {
        toast.success(`${email.email} has been deleted`)
        setConfirmEmail('')
        onOpenChange(false)
        onSuccess()
      } else {
        const errorMessage = typeof result.error === 'string' 
          ? result.error 
          : result.error?.message || 'Failed to delete email account'
        toast.error(errorMessage)
      }
    } catch {
      toast.error('Failed to delete email account')
    } finally {
      setIsLoading(false)
    }
  }

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      setConfirmEmail('')
    }
    onOpenChange(newOpen)
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2 text-destructive">
            <Trash2 className="h-5 w-5" />
            Delete Email Account
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-lg border border-destructive/20 bg-destructive/10 p-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 text-destructive" />
                <div className="text-sm">
                  <p className="font-medium text-destructive">This action cannot be undone!</p>
                  <p className="mt-1 text-muted-foreground">
                    All emails, contacts, and settings for this account will be permanently deleted.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirm-email">
                  Type <span className="font-mono font-semibold">{email.email}</span> to confirm:
                </Label>
                <Input
                  id="confirm-email"
                  value={confirmEmail}
                  onChange={(e) => setConfirmEmail(e.target.value)}
                  placeholder="Enter email address"
                  disabled={isLoading}
                  className="font-mono"
                />
              </div>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={isLoading}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={isLoading || !canDelete}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Delete Email
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
