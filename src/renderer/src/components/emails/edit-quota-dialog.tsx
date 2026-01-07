import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, HardDrive } from 'lucide-react'
import { toast } from 'sonner'
import { z } from 'zod'

import { EmailAccount } from '@/types/email'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form'

const editQuotaSchema = z.object({
  quota: z.number().min(0, 'Quota must be 0 or greater'),
  unlimited: z.boolean()
})

type EditQuotaFormValues = z.infer<typeof editQuotaSchema>

interface EditQuotaDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  serverId: string
  email: EmailAccount
  onSuccess: () => void
}

function formatMB(mb: number): string {
  if (mb === 0) return '0 MB'
  if (mb < 1024) return `${mb.toFixed(1)} MB`
  return `${(mb / 1024).toFixed(2)} GB`
}

export function EditQuotaDialog({
  open,
  onOpenChange,
  serverId,
  email,
  onSuccess
}: EditQuotaDialogProps) {
  const [isLoading, setIsLoading] = useState(false)

  const isCurrentlyUnlimited = email.quota === 0

  const form = useForm<EditQuotaFormValues>({
    resolver: zodResolver(editQuotaSchema),
    defaultValues: {
      quota: isCurrentlyUnlimited ? 250 : email.quota,
      unlimited: isCurrentlyUnlimited
    }
  })

  const unlimited = form.watch('unlimited')

  useEffect(() => {
    if (open) {
      const isUnlimited = email.quota === 0
      form.reset({
        quota: isUnlimited ? 250 : email.quota,
        unlimited: isUnlimited
      })
    }
  }, [email, open, form])

  const onSubmit = async (values: EditQuotaFormValues) => {
    setIsLoading(true)
    try {
      const result = await window.api.cpanel.updateQuota(serverId, {
        email: email.email,
        domain: email.domain,
        quota: values.unlimited ? 0 : values.quota
      })

      if (result.success) {
        toast.success(
          values.unlimited
            ? `${email.email} now has unlimited quota`
            : `Quota for ${email.email} set to ${values.quota} MB`
        )
        form.reset()
        onOpenChange(false)
        onSuccess()
      } else {
        const errorMessage = typeof result.error === 'string' 
          ? result.error 
          : result.error?.message || 'Failed to update quota'
        toast.error(errorMessage)
      }
    } catch {
      toast.error('Failed to update quota')
    } finally {
      setIsLoading(false)
    }
  }

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      form.reset()
    }
    onOpenChange(newOpen)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <HardDrive className="h-5 w-5" />
            Edit Storage Quota
          </DialogTitle>
          <DialogDescription>
            Update the storage quota for <span className="font-medium">{email.email}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-lg bg-muted p-3 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Current Usage:</span>
            <span className="font-medium">{formatMB(email.quotaUsed)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Current Quota:</span>
            <span className="font-medium">
              {isCurrentlyUnlimited ? 'Unlimited' : `${email.quota} MB`}
            </span>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="unlimited"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormLabel className="font-normal">Unlimited quota</FormLabel>
                </FormItem>
              )}
            />

            {!unlimited && (
              <FormField
                control={form.control}
                name="quota"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Storage Quota (MB)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="250" {...field} disabled={isLoading} />
                    </FormControl>
                    <FormDescription>
                      {email.quotaUsed > 0 && field.value < email.quotaUsed && (
                        <span className="text-yellow-600">
                          Warning: New quota is less than current usage ({email.quotaUsed.toFixed(1)} MB)
                        </span>
                      )}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => handleOpenChange(false)} disabled={isLoading}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Update Quota
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
