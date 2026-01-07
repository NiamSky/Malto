import type {
  Server,
  ServerFormData,
  CreateEmailData,
  UpdatePasswordData,
  UpdateQuotaData,
  EmailAccount,
  EmailDomain,
  ActivityLog,
  ActivityAction,
  ApiResult
} from '../main/types'

interface ServersAPI {
  getAll: () => Promise<Server[]>
  get: (serverId: string) => Promise<Server | undefined>
  create: (data: ServerFormData) => Promise<ApiResult<Server>>
  update: (serverId: string, data: Partial<ServerFormData>) => Promise<ApiResult<Server>>
  delete: (serverId: string) => Promise<{ success: boolean }>
  testConnection: (data: ServerFormData) => Promise<ApiResult<{ domains: string[] }>>
}

interface CpanelAPI {
  listDomains: (serverId: string) => Promise<ApiResult<EmailDomain[]>>
  listEmails: (serverId: string, domain?: string) => Promise<ApiResult<EmailAccount[]>>
  createEmail: (serverId: string, data: CreateEmailData) => Promise<ApiResult<void>>
  deleteEmail: (serverId: string, email: string, domain: string) => Promise<ApiResult<void>>
  updatePassword: (serverId: string, data: UpdatePasswordData) => Promise<ApiResult<void>>
  updateQuota: (serverId: string, data: UpdateQuotaData) => Promise<ApiResult<void>>
  suspendEmail: (serverId: string, email: string, domain: string) => Promise<ApiResult<void>>
  unsuspendEmail: (serverId: string, email: string, domain: string) => Promise<ApiResult<void>>
  bulkDeleteEmails: (
    serverId: string,
    emails: Array<{ email: string; domain: string }>
  ) => Promise<ApiResult<Array<{ email: string; success: boolean; error?: string }>>>
  bulkSuspendEmails: (
    serverId: string,
    emails: Array<{ email: string; domain: string }>
  ) => Promise<ApiResult<Array<{ email: string; success: boolean; error?: string }>>>
  bulkUnsuspendEmails: (
    serverId: string,
    emails: Array<{ email: string; domain: string }>
  ) => Promise<ApiResult<Array<{ email: string; success: boolean; error?: string }>>>
  getDiskUsage: (serverId: string) => Promise<ApiResult<{ used: number; available: number }>>
}

interface ActivityAPI {
  getLogs: (options?: {
    limit?: number
    offset?: number
    serverId?: string
    action?: ActivityAction
    status?: 'success' | 'failed'
  }) => Promise<{ logs: ActivityLog[]; total: number }>
  clearLogs: () => Promise<{ success: boolean }>
  clearServerLogs: (serverId: string) => Promise<{ success: boolean }>
  exportLogs: () => Promise<ActivityLog[]>
}

interface ElectronAPI {
  servers: ServersAPI
  cpanel: CpanelAPI
  activity: ActivityAPI
}

declare global {
  interface Window {
    api: ElectronAPI
  }
}
