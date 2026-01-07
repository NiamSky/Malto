export type ActivityAction =
  | 'create'
  | 'delete'
  | 'update_password'
  | 'update_quota'
  | 'suspend'
  | 'unsuspend'
  | 'bulk_delete'
  | 'bulk_suspend'
  | 'bulk_unsuspend'
  | 'bulk_import'
  | 'export'

export type ActivityStatus = 'success' | 'failed'

export interface ActivityLog {
  id: string
  timestamp: string
  action: ActivityAction
  target: string
  serverId: string
  serverName: string
  status: ActivityStatus
  errorMessage?: string
  metadata?: Record<string, unknown>
}
