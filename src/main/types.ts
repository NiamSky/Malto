// Shared types between main and renderer processes

export interface Server {
  id: string
  name: string
  hostname: string
  port: number
  username: string
  sslVerify: boolean
  createdAt: string
  updatedAt: string
}

export interface ServerFormData {
  name: string
  hostname: string
  port: number
  username: string
  apiToken: string
  sslVerify: boolean
}

export interface EmailAccount {
  email: string
  user: string
  domain: string
  quota: number
  quotaUsed: number
  suspended: boolean
  holdIncoming: boolean
  holdOutgoing: boolean
}

export interface CreateEmailData {
  username: string
  domain: string
  password: string
  quota: number
}

export interface UpdatePasswordData {
  email: string
  domain: string
  password: string
}

export interface UpdateQuotaData {
  email: string
  domain: string
  quota: number
}

export interface EmailDomain {
  domain: string
  main: boolean
}

export interface CpanelApiResponse<T = unknown> {
  apiversion: number
  func: string
  module: string
  result: {
    data: T
    errors: string[] | null
    messages: string[] | null
    status: 0 | 1
    warnings: string[] | null
  }
}

export interface ApiResult<T> {
  success: boolean
  data?: T
  error?: {
    message: string
    code?: string
    details?: unknown
  }
}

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

export interface ActivityLog {
  id: string
  timestamp: string
  action: ActivityAction
  target: string
  serverId: string
  serverName: string
  status: 'success' | 'failed'
  errorMessage?: string
  metadata?: Record<string, unknown>
}
