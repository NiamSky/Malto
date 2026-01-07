import { useState, useMemo } from 'react'
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable
} from '@tanstack/react-table'
import {
  Mail,
  Plus,
  RefreshCw,
  Download,
  Upload,
  MoreHorizontal,
  ArrowUpDown,
  Check,
  X,
  Key,
  HardDrive,
  Trash2,
  PlayCircle,
  PauseCircle,
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  AlertCircle
} from 'lucide-react'
import { toast } from 'sonner'

import { EmailAccount } from '@/types/email'
import { useAppStore } from '@/stores/app-store'
import { useDomains } from '@/hooks/use-domains'
import { useEmailAccounts } from '@/hooks/use-emails'
import { useServers } from '@/hooks/use-servers'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger
} from '@/components/ui/tooltip'
import { Card, CardContent } from '@/components/ui/card'

import { CreateEmailDialog } from '@/components/emails/create-email-dialog'
import { ChangePasswordDialog } from '@/components/emails/change-password-dialog'
import { EditQuotaDialog } from '@/components/emails/edit-quota-dialog'
import { DeleteEmailDialog } from '@/components/emails/delete-email-dialog'
import { BulkActionsBar } from '@/components/emails/bulk-actions-bar'

function formatMB(mb: number): string {
  if (mb === 0) return '0 MB'
  if (mb < 1) return `${(mb * 1024).toFixed(1)} KB`
  if (mb < 1024) return `${mb.toFixed(1)} MB`
  return `${(mb / 1024).toFixed(2)} GB`
}

function formatQuota(quota: number): string {
  if (quota === 0) return 'Unlimited'
  return formatMB(quota)
}

function getUsagePercentage(used: number, quota: number): number {
  if (quota === 0) return 0 // Unlimited
  return Math.min(100, (used / quota) * 100)
}

export default function EmailsPage() {
  const { activeServerId, activeDomain, setActiveDomain } = useAppStore()
  const { data: servers } = useServers()
  const { data: domains, isLoading: domainsLoading } = useDomains(activeServerId)
  const {
    data: emailsData,
    isLoading: emailsLoading,
    refetch: refetchEmails
  } = useEmailAccounts(activeServerId, activeDomain)

  const emails = emailsData ?? []
  const activeServer = servers?.find((s) => s.id === activeServerId)

  // Table state
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})
  const [globalFilter, setGlobalFilter] = useState('')

  // Dialog state
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false)
  const [quotaDialogOpen, setQuotaDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [selectedEmail, setSelectedEmail] = useState<EmailAccount | null>(null)

  const handleChangePassword = (email: EmailAccount) => {
    setSelectedEmail(email)
    setPasswordDialogOpen(true)
  }

  const handleEditQuota = (email: EmailAccount) => {
    setSelectedEmail(email)
    setQuotaDialogOpen(true)
  }

  const handleDelete = (email: EmailAccount) => {
    setSelectedEmail(email)
    setDeleteDialogOpen(true)
  }

  const handleSuspend = async (email: EmailAccount) => {
    if (!activeServerId) return
    try {
      const result = email.suspended
        ? await window.api.cpanel.unsuspendEmail(activeServerId, email.email, email.domain)
        : await window.api.cpanel.suspendEmail(activeServerId, email.email, email.domain)

      if (result.success) {
        toast.success(
          email.suspended
            ? `${email.email} has been unsuspended`
            : `${email.email} has been suspended`
        )
        refetchEmails()
      } else {
        const errorMessage = typeof result.error === 'string'
          ? result.error
          : result.error?.message || 'Failed to update suspension status'
        toast.error(errorMessage)
      }
    } catch {
      toast.error('Failed to update suspension status')
    }
  }

  const columns: ColumnDef<EmailAccount>[] = useMemo(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && 'indeterminate')
            }
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
            aria-label="Select all"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label="Select row"
          />
        ),
        enableSorting: false,
        enableHiding: false
      },
      {
        accessorKey: 'email',
        header: ({ column }) => (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="-ml-4"
          >
            Email Address
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        ),
        cell: ({ row }) => {
          const email = row.original
          return (
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">{email.email}</span>
              {email.suspended && (
                <Badge variant="destructive" className="text-xs">
                  Suspended
                </Badge>
              )}
            </div>
          )
        }
      },
      {
        accessorKey: 'quotaUsed',
        header: ({ column }) => (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="-ml-4"
          >
            Disk Usage
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        ),
        cell: ({ row }) => {
          const email = row.original
          const percentage = getUsagePercentage(email.quotaUsed, email.quota)
          const isHigh = percentage > 80
          const isCritical = percentage > 95

          return (
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm">
                <span>{formatMB(email.quotaUsed)}</span>
                <span className="text-muted-foreground">/</span>
                <span className="text-muted-foreground">{formatQuota(email.quota)}</span>
              </div>
              {email.quota !== 0 && (
                <div className="h-1.5 w-24 rounded-full bg-secondary">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isCritical
                        ? 'bg-destructive'
                        : isHigh
                          ? 'bg-yellow-500'
                          : 'bg-primary'
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              )}
            </div>
          )
        }
      },
      {
        accessorKey: 'suspended',
        header: 'Status',
        cell: ({ row }) => {
          const suspended = row.original.suspended
          return (
            <Badge variant={suspended ? 'destructive' : 'default'}>
              {suspended ? (
                <span className="flex items-center gap-1">
                  <X className="h-3 w-3" /> Suspended
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <Check className="h-3 w-3" /> Active
                </span>
              )}
            </Badge>
          )
        },
        filterFn: (row, _id, value) => {
          if (value === 'all') return true
          if (value === 'active') return !row.original.suspended
          if (value === 'suspended') return row.original.suspended
          return true
        }
      },
      {
        id: 'actions',
        enableHiding: false,
        cell: ({ row }) => {
          const email = row.original

          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <span className="sr-only">Open menu</span>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => handleChangePassword(email)}>
                  <Key className="mr-2 h-4 w-4" />
                  Change Password
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleEditQuota(email)}>
                  <HardDrive className="mr-2 h-4 w-4" />
                  Edit Quota
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleSuspend(email)}>
                  {email.suspended ? (
                    <>
                      <PlayCircle className="mr-2 h-4 w-4" />
                      Unsuspend
                    </>
                  ) : (
                    <>
                      <PauseCircle className="mr-2 h-4 w-4" />
                      Suspend
                    </>
                  )}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => handleDelete(email)}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )
        }
      }
    ],
    [activeServerId]
  )

  const table = useReactTable({
    data: emails,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: 'includesString',
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      globalFilter
    }
  })

  const selectedEmails = table.getFilteredSelectedRowModel().rows.map((row) => row.original)

  // No server selected
  if (!activeServerId || !activeServer) {
    return (
      <div className="flex h-full items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <AlertCircle className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold">No Server Selected</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Please select a server from the sidebar to manage email accounts.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Email Accounts</h1>
          <p className="text-muted-foreground">
            Manage email accounts on {activeServer.name}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="icon" onClick={() => refetchEmails()}>
                <RefreshCw className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Refresh</TooltipContent>
          </Tooltip>
          <Button variant="outline">
            <Upload className="mr-2 h-4 w-4" />
            Import CSV
          </Button>
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button onClick={() => setCreateDialogOpen(true)} disabled={!activeDomain} className="animate-scale-in">
            <Plus className="mr-2 h-4 w-4" />
            Add Email
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            {/* Domain selector */}
            <div className="w-64">
              <Select
                value={activeDomain || ''}
                onValueChange={(value) => setActiveDomain(value || null)}
                disabled={domainsLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a domain" />
                </SelectTrigger>
                <SelectContent>
                  {domains?.map((domain) => (
                    <SelectItem key={domain.domain} value={domain.domain}>
                      {domain.domain}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search emails..."
                value={globalFilter}
                onChange={(e) => setGlobalFilter(e.target.value)}
                className="pl-9"
              />
            </div>

            {/* Status filter */}
            <Select
              value={
                (table.getColumn('suspended')?.getFilterValue() as string) || 'all'
              }
              onValueChange={(value) =>
                table.getColumn('suspended')?.setFilterValue(value === 'all' ? '' : value)
              }
            >
              <SelectTrigger className="w-36">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Bulk actions bar */}
      {selectedEmails.length > 0 && (
        <BulkActionsBar
          selectedEmails={selectedEmails}
          serverId={activeServerId}
          onSuccess={() => {
            refetchEmails()
            table.toggleAllRowsSelected(false)
          }}
        />
      )}

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {!activeDomain ? (
            <div className="flex h-64 items-center justify-center">
              <div className="text-center">
                <Mail className="mx-auto h-12 w-12 text-muted-foreground/50" />
                <h3 className="mt-4 text-lg font-semibold">Select a Domain</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Choose a domain from the dropdown above to view email accounts.
                </p>
              </div>
            </div>
          ) : emailsLoading ? (
            <div className="p-4 animate-pulse">
              <div className="space-y-4">
                {/* Header skeleton */}
                <div className="flex items-center gap-4 border-b pb-3">
                  <Skeleton className="h-4 w-4" />
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-16" />
                </div>
                {/* Row skeletons */}
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="flex items-center gap-4" style={{ animationDelay: `${i * 50}ms` }}>
                    <Skeleton className="h-4 w-4" />
                    <div className="flex items-center gap-2 flex-1">
                      <Skeleton className="h-4 w-4 rounded-full" />
                      <Skeleton className="h-4 w-48" />
                    </div>
                    <div className="space-y-1">
                      <Skeleton className="h-3 w-24" />
                      <Skeleton className="h-1.5 w-24 rounded-full" />
                    </div>
                    <Skeleton className="h-6 w-16 rounded-full" />
                    <Skeleton className="h-8 w-8 rounded" />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id}>
                      {headerGroup.headers.map((header) => (
                        <TableHead key={header.id}>
                          {header.isPlaceholder
                            ? null
                            : flexRender(header.column.columnDef.header, header.getContext())}
                        </TableHead>
                      ))}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody>
                  {table.getRowModel().rows?.length ? (
                    table.getRowModel().rows.map((row) => (
                      <TableRow
                        key={row.id}
                        data-state={row.getIsSelected() && 'selected'}
                      >
                        {row.getVisibleCells().map((cell) => (
                          <TableCell key={cell.id}>
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={columns.length} className="h-24 text-center">
                        No email accounts found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>

              {/* Pagination */}
              <div className="flex items-center justify-between border-t px-4 py-4">
                <div className="text-sm text-muted-foreground">
                  {table.getFilteredSelectedRowModel().rows.length} of{' '}
                  {table.getFilteredRowModel().rows.length} row(s) selected.
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-sm text-muted-foreground">
                    Page {table.getState().pagination.pageIndex + 1} of{' '}
                    {table.getPageCount()}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => table.setPageIndex(0)}
                      disabled={!table.getCanPreviousPage()}
                    >
                      <ChevronsLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => table.previousPage()}
                      disabled={!table.getCanPreviousPage()}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => table.nextPage()}
                      disabled={!table.getCanNextPage()}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                      disabled={!table.getCanNextPage()}
                    >
                      <ChevronsRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Dialogs */}
      <CreateEmailDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        serverId={activeServerId}
        domain={activeDomain || ''}
        onSuccess={() => refetchEmails()}
      />

      {selectedEmail && (
        <>
          <ChangePasswordDialog
            open={passwordDialogOpen}
            onOpenChange={setPasswordDialogOpen}
            serverId={activeServerId}
            email={selectedEmail}
            onSuccess={() => refetchEmails()}
          />

          <EditQuotaDialog
            open={quotaDialogOpen}
            onOpenChange={setQuotaDialogOpen}
            serverId={activeServerId}
            email={selectedEmail}
            onSuccess={() => refetchEmails()}
          />

          <DeleteEmailDialog
            open={deleteDialogOpen}
            onOpenChange={setDeleteDialogOpen}
            serverId={activeServerId}
            email={selectedEmail}
            onSuccess={() => {
              refetchEmails()
              setSelectedEmail(null)
            }}
          />
        </>
      )}
    </div>
  )
}
