import { ipcMain } from 'electron'
import { createCpanelService } from '../services/cpanel-api'
import { ActivityLogService } from '../services/activity-log'
import { CredentialStore } from '../services/credential-store'
import type { CreateEmailData, UpdatePasswordData, UpdateQuotaData } from '../types'

export function registerCpanelHandlers(): void {
  /**
   * List domains for a server
   */
  ipcMain.handle('cpanel:listDomains', async (_, serverId: string) => {
    const api = createCpanelService(serverId)
    if (!api) {
      return { success: false, error: { message: 'Failed to initialize API service' } }
    }
    return await api.listDomains()
  })

  /**
   * List email accounts
   */
  ipcMain.handle('cpanel:listEmails', async (_, serverId: string, domain?: string) => {
    const api = createCpanelService(serverId)
    if (!api) {
      return { success: false, error: { message: 'Failed to initialize API service' } }
    }
    return await api.listEmailAccounts(domain)
  })

  /**
   * Create email account
   */
  ipcMain.handle('cpanel:createEmail', async (_, serverId: string, data: CreateEmailData) => {
    const api = createCpanelService(serverId)
    const server = CredentialStore.getServer(serverId)

    if (!api || !server) {
      return { success: false, error: { message: 'Failed to initialize API service' } }
    }

    const result = await api.createEmailAccount(data)
    const email = `${data.username}@${data.domain}`

    ActivityLogService.addLog(
      'create',
      email,
      serverId,
      server.name,
      result.success ? 'success' : 'failed',
      result.error?.message
    )

    return result
  })

  /**
   * Delete email account
   */
  ipcMain.handle('cpanel:deleteEmail', async (_, serverId: string, email: string, domain: string) => {
    const api = createCpanelService(serverId)
    const server = CredentialStore.getServer(serverId)

    if (!api || !server) {
      return { success: false, error: { message: 'Failed to initialize API service' } }
    }

    const result = await api.deleteEmailAccount(email, domain)

    ActivityLogService.addLog(
      'delete',
      email,
      serverId,
      server.name,
      result.success ? 'success' : 'failed',
      result.error?.message
    )

    return result
  })

  /**
   * Update password
   */
  ipcMain.handle('cpanel:updatePassword', async (_, serverId: string, data: UpdatePasswordData) => {
    const api = createCpanelService(serverId)
    const server = CredentialStore.getServer(serverId)

    if (!api || !server) {
      return { success: false, error: { message: 'Failed to initialize API service' } }
    }

    const result = await api.updatePassword(data)

    ActivityLogService.addLog(
      'update_password',
      data.email,
      serverId,
      server.name,
      result.success ? 'success' : 'failed',
      result.error?.message
    )

    return result
  })

  /**
   * Update quota
   */
  ipcMain.handle('cpanel:updateQuota', async (_, serverId: string, data: UpdateQuotaData) => {
    const api = createCpanelService(serverId)
    const server = CredentialStore.getServer(serverId)

    if (!api || !server) {
      return { success: false, error: { message: 'Failed to initialize API service' } }
    }

    const result = await api.updateQuota(data)

    ActivityLogService.addLog(
      'update_quota',
      data.email,
      serverId,
      server.name,
      result.success ? 'success' : 'failed',
      result.error?.message,
      { newQuota: data.quota }
    )

    return result
  })

  /**
   * Suspend email account
   */
  ipcMain.handle('cpanel:suspendEmail', async (_, serverId: string, email: string, domain: string) => {
    const api = createCpanelService(serverId)
    const server = CredentialStore.getServer(serverId)

    if (!api || !server) {
      return { success: false, error: { message: 'Failed to initialize API service' } }
    }

    const result = await api.suspendEmailAccount(email, domain)

    ActivityLogService.addLog(
      'suspend',
      email,
      serverId,
      server.name,
      result.success ? 'success' : 'failed',
      result.error?.message
    )

    return result
  })

  /**
   * Unsuspend email account
   */
  ipcMain.handle('cpanel:unsuspendEmail', async (_, serverId: string, email: string, domain: string) => {
    const api = createCpanelService(serverId)
    const server = CredentialStore.getServer(serverId)

    if (!api || !server) {
      return { success: false, error: { message: 'Failed to initialize API service' } }
    }

    const result = await api.unsuspendEmailAccount(email, domain)

    ActivityLogService.addLog(
      'unsuspend',
      email,
      serverId,
      server.name,
      result.success ? 'success' : 'failed',
      result.error?.message
    )

    return result
  })

  /**
   * Bulk delete emails
   */
  ipcMain.handle(
    'cpanel:bulkDeleteEmails',
    async (_, serverId: string, emails: Array<{ email: string; domain: string }>) => {
      const api = createCpanelService(serverId)
      const server = CredentialStore.getServer(serverId)

      if (!api || !server) {
        return { success: false, error: { message: 'Failed to initialize API service' } }
      }

      const results: Array<{ email: string; success: boolean; error?: string }> = []

      for (const { email, domain } of emails) {
        const result = await api.deleteEmailAccount(email, domain)
        results.push({
          email,
          success: result.success,
          error: result.error?.message
        })
      }

      const successCount = results.filter((r) => r.success).length
      const failCount = results.filter((r) => !r.success).length

      ActivityLogService.addLog(
        'bulk_delete',
        `${successCount} deleted, ${failCount} failed`,
        serverId,
        server.name,
        failCount === 0 ? 'success' : 'failed',
        undefined,
        { results }
      )

      return { success: true, data: results }
    }
  )

  /**
   * Bulk suspend emails
   */
  ipcMain.handle(
    'cpanel:bulkSuspendEmails',
    async (_, serverId: string, emails: Array<{ email: string; domain: string }>) => {
      const api = createCpanelService(serverId)
      const server = CredentialStore.getServer(serverId)

      if (!api || !server) {
        return { success: false, error: { message: 'Failed to initialize API service' } }
      }

      const results: Array<{ email: string; success: boolean; error?: string }> = []

      for (const { email, domain } of emails) {
        const result = await api.suspendEmailAccount(email, domain)
        results.push({
          email,
          success: result.success,
          error: result.error?.message
        })
      }

      const successCount = results.filter((r) => r.success).length

      ActivityLogService.addLog(
        'bulk_suspend',
        `${successCount} suspended`,
        serverId,
        server.name,
        successCount > 0 ? 'success' : 'failed',
        undefined,
        { results }
      )

      return { success: true, data: results }
    }
  )

  /**
   * Bulk unsuspend emails
   */
  ipcMain.handle(
    'cpanel:bulkUnsuspendEmails',
    async (_, serverId: string, emails: Array<{ email: string; domain: string }>) => {
      const api = createCpanelService(serverId)
      const server = CredentialStore.getServer(serverId)

      if (!api || !server) {
        return { success: false, error: { message: 'Failed to initialize API service' } }
      }

      const results: Array<{ email: string; success: boolean; error?: string }> = []

      for (const { email, domain } of emails) {
        const result = await api.unsuspendEmailAccount(email, domain)
        results.push({
          email,
          success: result.success,
          error: result.error?.message
        })
      }

      const successCount = results.filter((r) => r.success).length

      ActivityLogService.addLog(
        'bulk_unsuspend',
        `${successCount} unsuspended`,
        serverId,
        server.name,
        successCount > 0 ? 'success' : 'failed',
        undefined,
        { results }
      )

      return { success: true, data: results }
    }
  )

  /**
   * Get disk usage
   */
  ipcMain.handle('cpanel:getDiskUsage', async (_, serverId: string) => {
    const api = createCpanelService(serverId)
    if (!api) {
      return { success: false, error: { message: 'Failed to initialize API service' } }
    }
    return await api.getDiskUsage()
  })
}
