import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Eye, EyeOff, CheckCircle2, XCircle } from 'lucide-react'
import { toast } from 'sonner'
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
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { serverFormSchema, type ServerFormData } from '@/lib/validations'
import { useCreateServer, useUpdateServer, useTestServerConnection } from '@/hooks/use-servers'
import type { Server } from '@/types'

interface ServerFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  server?: Server | null
}

export function ServerFormDialog({ open, onOpenChange, server }: ServerFormDialogProps) {
  const [showToken, setShowToken] = useState(false)
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null)

  const isEditing = !!server
  const createMutation = useCreateServer()
  const updateMutation = useUpdateServer()
  const testMutation = useTestServerConnection()

  const form = useForm<ServerFormData>({
    resolver: zodResolver(serverFormSchema),
    defaultValues: {
      name: '',
      hostname: '',
      port: 2083,
      username: '',
      apiToken: '',
      sslVerify: true
    }
  })

  useEffect(() => {
    if (server) {
      form.reset({
        name: server.name,
        hostname: server.hostname,
        port: server.port,
        username: server.username,
        apiToken: '', // Don't show existing token
        sslVerify: server.sslVerify
      })
    } else {
      form.reset({
        name: '',
        hostname: '',
        port: 2083,
        username: '',
        apiToken: '',
        sslVerify: true
      })
    }
    setTestResult(null)
  }, [server, open, form])

  const handleTest = async () => {
    const values = form.getValues()
    const result = await testMutation.mutateAsync(values)

    if (result.success) {
      setTestResult({
        success: true,
        message: `Connected! Found ${result.data?.domains.length || 0} domains.`
      })
    } else {
      setTestResult({
        success: false,
        message: result.error?.message || 'Connection failed'
      })
    }
  }

  const onSubmit = async (data: ServerFormData) => {
    try {
      if (isEditing && server) {
        const result = await updateMutation.mutateAsync({
          serverId: server.id,
          data: data.apiToken ? data : { ...data, apiToken: undefined }
        })
        if (result.success) {
          toast.success('Server updated successfully')
          onOpenChange(false)
        } else {
          toast.error(result.error?.message || 'Failed to update server')
        }
      } else {
        const result = await createMutation.mutateAsync(data)
        if (result.success) {
          toast.success('Server added successfully')
          onOpenChange(false)
        } else {
          toast.error(result.error?.message || 'Failed to add server')
        }
      }
    } catch (error) {
      toast.error('An unexpected error occurred')
    }
  }

  const isSubmitting = createMutation.isPending || updateMutation.isPending

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Server' : 'Add Server'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Update server connection details'
              : 'Enter your cPanel server details to connect'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Server Name</FormLabel>
                  <FormControl>
                    <Input placeholder="My Production Server" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="hostname"
                render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>Hostname</FormLabel>
                    <FormControl>
                      <Input placeholder="cpanel.example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="port"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Port</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>cPanel Username</FormLabel>
                  <FormControl>
                    <Input placeholder="username" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="apiToken"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    API Token {isEditing && <span className="text-muted-foreground">(leave blank to keep)</span>}
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type={showToken ? 'text' : 'password'}
                        placeholder={isEditing ? '••••••••••••' : 'Enter API token'}
                        {...field}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-full px-3"
                        onClick={() => setShowToken(!showToken)}
                      >
                        {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </FormControl>
                  <FormDescription>
                    Create an API token in cPanel → Security → Manage API Tokens
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="sslVerify"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>Verify SSL Certificate</FormLabel>
                    <FormDescription>Disable only for self-signed certificates</FormDescription>
                  </div>
                </FormItem>
              )}
            />

            {/* Test Connection Result */}
            {testResult && (
              <div
                className={`flex items-center gap-2 rounded-md p-3 text-sm ${
                  testResult.success
                    ? 'bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300'
                    : 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300'
                }`}
              >
                {testResult.success ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <XCircle className="h-4 w-4" />
                )}
                {testResult.message}
              </div>
            )}

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                type="button"
                variant="outline"
                onClick={handleTest}
                disabled={testMutation.isPending || !form.formState.isValid}
              >
                {testMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Test Connection
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isEditing ? 'Update' : 'Add Server'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
