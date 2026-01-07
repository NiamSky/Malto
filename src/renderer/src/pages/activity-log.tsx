import { useState } from 'react'
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable
} from '@tanstack/react-table'
import {
  History,
  RefreshCw,
  Trash2,
  Download,
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react'
import { format } from 'date-fns'
import { toast } from 'sonner'

import { ActivityLog, ActivityStatus } from '@/types/activity'
import { useActivityLogs } from '@/hooks/use-activity-log'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from '@/components/ui/alert-dialog'

const actionLabels: Record<string, string> = {
  create_email: 'Create Email',
  delete_email: 'Delete Email',
  change_password: 'Change Password',
  change_quota: 'Change Quota',
  suspend_login: 'Suspend Account',
  unsuspend_login: 'Unsuspend Account',
  bulk_suspend: 'Bulk Suspend',
  bulk_unsuspend: 'Bulk Unsuspend',
  bulk_delete: 'Bulk Delete',
  test_connection: 'Test Connection',
  create_server: 'Add Server',
  update_server: 'Update Server',
  delete_server: 'Delete Server'
}

const getActionLabel = (action: string): string => {
  return actionLabels[action] || action.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())
}

const getStatusIcon = (status: ActivityStatus) => {
  if (status === 'success') {
    return <CheckCircle className="h-4 w-4 text-green-500" />
  }
  return <XCircle className="h-4 w-4 text-destructive" />
}

// Skeleton components
function ActivityLogTableSkeleton() {
  return (
    <Card className="animate-pulse">
      <CardContent className="p-4">
        <div className="space-y-4">
          {/* Header skeleton */}
          <div className="flex items-center gap-4 border-b pb-3">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-16" />
          </div>
          {/* Row skeletons */}
          {[...Array(10)].map((_, i) => (
            <div key={i} className="flex items-center gap-4" style={{ animationDelay: `${i * 30}ms` }}>
              <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-4 rounded-full" />
                <div>
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="mt-1 h-3 w-16" />
                </div>
              </div>
              <Skeleton className="h-6 w-28 rounded-full" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-40" />
              <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-4 rounded-full" />
                <Skeleton className="h-4 w-16" />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function ActivityLogPageSkeleton() {
  return (
    <div className="flex flex-col gap-4 animate-fade-in">
      {/* Header skeleton */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-10 w-10 rounded" />
          <Skeleton className="h-10 w-28 rounded" />
          <Skeleton className="h-10 w-28 rounded" />
        </div>
      </div>
      {/* Filters skeleton */}
      <Card className="animate-pulse">
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <Skeleton className="h-10 flex-1 rounded" />
            <Skeleton className="h-10 w-48 rounded" />
            <Skeleton className="h-10 w-36 rounded" />
          </div>
        </CardContent>
      </Card>
      {/* Table skeleton */}
      <ActivityLogTableSkeleton />
    </div>
  )
}

export default function ActivityLogPage() {
  const { data: logsData, isLoading, refetch } = useActivityLogs()
  const logs = logsData?.logs ?? []
  const [clearDialogOpen, setClearDialogOpen] = useState(false)
  const [isClearing, setIsClearing] = useState(false)

  // Table state
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'timestamp', desc: true }
  ])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [globalFilter, setGlobalFilter] = useState('')

  const handleClearLogs = async () => {
    setIsClearing(true)
    try {
      await window.api.activity.clearLogs()
      toast.success('Activity logs cleared')
      refetch()
    } catch {
      toast.error('Failed to clear logs')
    } finally {
      setIsClearing(false)
      setClearDialogOpen(false)
    }
  }

  const handleExportLogs = () => {
    if (!logs || logs.length === 0) {
      toast.error('No logs to export')
      return
    }

    const csvContent = [
      ['Timestamp', 'Action', 'Server', 'Target', 'Status', 'Error'].join(','),
      ...logs.map((log) =>
        [
          format(new Date(log.timestamp), 'yyyy-MM-dd HH:mm:ss'),
          getActionLabel(log.action),
          log.serverName || '-',
          log.target || '-',
          log.status,
          log.errorMessage || ''
        ]
          .map((field) => `"${String(field).replace(/"/g, '""')}"`)
          .join(',')
      )
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `malto-activity-log-${format(new Date(), 'yyyy-MM-dd')}.csv`
    link.click()
    URL.revokeObjectURL(link.href)

    toast.success('Activity logs exported')
  }

  const columns: ColumnDef<ActivityLog>[] = [
    {
      accessorKey: 'timestamp',
      header: 'Time',
      cell: ({ row }) => {
        const timestamp = new Date(row.original.timestamp)
        return (
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <div>
              <div className="font-medium">
                {format(timestamp, 'MMM d, yyyy')}
              </div>
              <div className="text-xs text-muted-foreground">
                {format(timestamp, 'HH:mm:ss')}
              </div>
            </div>
          </div>
        )
      }
    },
    {
      accessorKey: 'action',
      header: 'Action',
      cell: ({ row }) => {
        return (
          <Badge variant="outline">
            {getActionLabel(row.original.action)}
          </Badge>
        )
      },
      filterFn: (row, _id, value) => {
        if (value === 'all') return true
        return row.original.action === value
      }
    },
    {
      accessorKey: 'serverName',
      header: 'Server',
      cell: ({ row }) => {
        return (
          <span className="text-muted-foreground">
            {row.original.serverName || '-'}
          </span>
        )
      }
    },
    {
      accessorKey: 'target',
      header: 'Target',
      cell: ({ row }) => {
        const target = row.original.target
        if (!target) return <span className="text-muted-foreground">-</span>
        return <span className="font-mono text-sm">{target}</span>
      }
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const status = row.original.status
        return (
          <div className="flex items-center gap-2">
            {getStatusIcon(status)}
            <span className={status === 'success' ? 'text-green-600' : 'text-destructive'}>
              {status === 'success' ? 'Success' : 'Failed'}
            </span>
          </div>
        )
      },
      filterFn: (row, _id, value) => {
        if (value === 'all') return true
        return row.original.status === value
      }
    },
    {
      accessorKey: 'errorMessage',
      header: 'Error',
      cell: ({ row }) => {
        const error = row.original.errorMessage
        if (!error) return <span className="text-muted-foreground">-</span>
        return (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="max-w-[200px] truncate text-sm text-destructive">
                {error}
              </span>
            </TooltipTrigger>
            <TooltipContent className="max-w-sm">
              <p>{error}</p>
            </TooltipContent>
          </Tooltip>
        )
      }
    }
  ]

  const table = useReactTable({
    data: logs ?? [],
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: 'includesString',
    state: {
      sorting,
      columnFilters,
      globalFilter
    },
    initialState: {
      pagination: {
        pageSize: 20
      }
    }
  })

  // Get unique actions for filter
  const uniqueActions = [...new Set(logs?.map((log) => log.action) || [])]

  if (isLoading) {
    return <ActivityLogPageSkeleton />
  }

  return (
    <div className="flex flex-col gap-4 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Activity Log</h1>
          <p className="text-muted-foreground">
            View all actions performed in the application
          </p>
        </div>
        <div className="flex items-center gap-2 animate-scale-in">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="icon" onClick={() => refetch()} className="transition-all duration-200 hover:scale-105">
                <RefreshCw className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Refresh</TooltipContent>
          </Tooltip>
          <Button variant="outline" onClick={handleExportLogs} className="transition-all duration-200 hover:scale-105">
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
          <AlertDialog open={clearDialogOpen} onOpenChange={setClearDialogOpen}>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="transition-all duration-200 hover:scale-105">
                <Trash2 className="mr-2 h-4 w-4" />
                Clear Logs
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Clear Activity Logs?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete all activity logs. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={isClearing}>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleClearLogs}
                  disabled={isClearing}
                  className="bg-destructive hover:bg-destructive/90"
                >
                  {isClearing ? 'Clearing...' : 'Clear All'}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {/* Filters */}
      <Card className="transition-all duration-200 hover:shadow-md" style={{ animationDelay: '50ms' }}>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search logs..."
                value={globalFilter}
                onChange={(e) => setGlobalFilter(e.target.value)}
                className="pl-9"
              />
            </div>

            {/* Action filter */}
            <Select
              value={(table.getColumn('action')?.getFilterValue() as string) || 'all'}
              onValueChange={(value) =>
                table.getColumn('action')?.setFilterValue(value === 'all' ? '' : value)
              }
            >
              <SelectTrigger className="w-48">
                <SelectValue placeholder="All Actions" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Actions</SelectItem>
                {uniqueActions.map((action) => (
                  <SelectItem key={action} value={action}>
                    {getActionLabel(action)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Status filter */}
            <Select
              value={(table.getColumn('status')?.getFilterValue() as string) || 'all'}
              onValueChange={(value) =>
                table.getColumn('status')?.setFilterValue(value === 'all' ? '' : value)
              }
            >
              <SelectTrigger className="w-36">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="success">Success</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="transition-all duration-200 hover:shadow-md" style={{ animationDelay: '100ms' }}>
        <CardContent className="p-0">
          {!logs || logs.length === 0 ? (
            <div className="flex h-64 items-center justify-center animate-fade-in">
              <div className="text-center">
                <History className="mx-auto h-12 w-12 text-muted-foreground/50" />
                <h3 className="mt-4 text-lg font-semibold">No Activity Yet</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Actions performed in the app will appear here.
                </p>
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
                      <TableRow key={row.id}>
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
                        No matching logs found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>

              {/* Pagination */}
              <div className="flex items-center justify-between border-t px-4 py-4">
                <div className="text-sm text-muted-foreground">
                  Showing {table.getRowModel().rows.length} of{' '}
                  {table.getFilteredRowModel().rows.length} logs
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
    </div>
  )
}
