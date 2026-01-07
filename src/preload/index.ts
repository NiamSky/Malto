import { contextBridge, ipcRenderer } from 'electron'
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

// Server management API
const serversApi = {
  getAll: (): Promise<Server[]> => ipcRenderer.invoke('servers:getAll'),
  get: (serverId: string): Promise<Server | undefined> => ipcRenderer.invoke('servers:get', serverId),
  create: (data: ServerFormData): Promise<ApiResult<Server>> => ipcRenderer.invoke('servers:create', data),
  update: (serverId: string, data: Partial<ServerFormData>): Promise<ApiResult<Server>> =>
    ipcRenderer.invoke('servers:update', serverId, data),
  delete: (serverId: string): Promise<{ success: boolean }> => ipcRenderer.invoke('servers:delete', serverId),
  testConnection: (data: ServerFormData): Promise<ApiResult<{ domains: string[] }>> =>
    ipcRenderer.invoke('servers:testConnection', data)
}

// cPanel email API
const cpanelApi = {
  listDomains: (serverId: string): Promise<ApiResult<EmailDomain[]>> =>
    ipcRenderer.invoke('cpanel:listDomains', serverId),
  listEmails: (serverId: string, domain?: string): Promise<ApiResult<EmailAccount[]>> =>
    ipcRenderer.invoke('cpanel:listEmails', serverId, domain),
  createEmail: (serverId: string, data: CreateEmailData): Promise<ApiResult<void>> =>
    ipcRenderer.invoke('cpanel:createEmail', serverId, data),
  deleteEmail: (serverId: string, email: string, domain: string): Promise<ApiResult<void>> =>
    ipcRenderer.invoke('cpanel:deleteEmail', serverId, email, domain),
  updatePassword: (serverId: string, data: UpdatePasswordData): Promise<ApiResult<void>> =>
    ipcRenderer.invoke('cpanel:updatePassword', serverId, data),
  updateQuota: (serverId: string, data: UpdateQuotaData): Promise<ApiResult<void>> =>
    ipcRenderer.invoke('cpanel:updateQuota', serverId, data),
  suspendEmail: (serverId: string, email: string, domain: string): Promise<ApiResult<void>> =>
    ipcRenderer.invoke('cpanel:suspendEmail', serverId, email, domain),
  unsuspendEmail: (serverId: string, email: string, domain: string): Promise<ApiResult<void>> =>
    ipcRenderer.invoke('cpanel:unsuspendEmail', serverId, email, domain),
  bulkDeleteEmails: (
    serverId: string,
    emails: Array<{ email: string; domain: string }>
  ): Promise<ApiResult<Array<{ email: string; success: boolean; error?: string }>>> =>
    ipcRenderer.invoke('cpanel:bulkDeleteEmails', serverId, emails),
  bulkSuspendEmails: (
    serverId: string,
    emails: Array<{ email: string; domain: string }>
  ): Promise<ApiResult<Array<{ email: string; success: boolean; error?: string }>>> =>
    ipcRenderer.invoke('cpanel:bulkSuspendEmails', serverId, emails),
  bulkUnsuspendEmails: (
    serverId: string,
    emails: Array<{ email: string; domain: string }>
  ): Promise<ApiResult<Array<{ email: string; success: boolean; error?: string }>>> =>
    ipcRenderer.invoke('cpanel:bulkUnsuspendEmails', serverId, emails),
  getDiskUsage: (serverId: string): Promise<ApiResult<{ used: number; available: number }>> =>
    ipcRenderer.invoke('cpanel:getDiskUsage', serverId)
}

// Activity log API
const activityApi = {
  getLogs: (options?: {
    limit?: number
    offset?: number
    serverId?: string
    action?: ActivityAction
    status?: 'success' | 'failed'
  }): Promise<{ logs: ActivityLog[]; total: number }> => ipcRenderer.invoke('activity:getLogs', options || {}),
  clearLogs: (): Promise<{ success: boolean }> => ipcRenderer.invoke('activity:clearLogs'),
  clearServerLogs: (serverId: string): Promise<{ success: boolean }> =>
    ipcRenderer.invoke('activity:clearServerLogs', serverId),
  exportLogs: (): Promise<ActivityLog[]> => ipcRenderer.invoke('activity:exportLogs')
}

// Combined API
const api = {
  servers: serversApi,
  cpanel: cpanelApi,
  activity: activityApi
}

// Expose the API to the renderer process
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error('Failed to expose API:', error)
  }
} else {
  // @ts-ignore
  window.api = api
}

// Export types for the renderer
export type ElectronAPI = typeof api
