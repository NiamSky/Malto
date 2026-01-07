import { ipcMain } from 'electron'
import { v4 as uuidv4 } from 'uuid'
import { CredentialStore } from '../services/credential-store'
import { CpanelApiService } from '../services/cpanel-api'
import type { Server, ServerFormData } from '../types'

export function registerCredentialHandlers(): void {
  /**
   * Get all servers
   */
  ipcMain.handle('servers:getAll', async () => {
    return CredentialStore.getServers()
  })

  /**
   * Get a single server
   */
  ipcMain.handle('servers:get', async (_, serverId: string) => {
    return CredentialStore.getServer(serverId)
  })

  /**
   * Create a new server
   */
  ipcMain.handle('servers:create', async (_, data: ServerFormData) => {
    const server: Server = {
      id: uuidv4(),
      name: data.name,
      hostname: data.hostname,
      port: data.port,
      username: data.username,
      sslVerify: data.sslVerify,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    const saved = CredentialStore.saveServer(server)
    if (!saved) {
      return { success: false, error: { message: 'Failed to save server' } }
    }

    const tokenSaved = CredentialStore.saveApiToken(server.id, data.apiToken)
    if (!tokenSaved) {
      CredentialStore.deleteServer(server.id)
      return { success: false, error: { message: 'Failed to save credentials' } }
    }

    return { success: true, data: server }
  })

  /**
   * Update an existing server
   */
  ipcMain.handle('servers:update', async (_, serverId: string, data: Partial<ServerFormData>) => {
    const existing = CredentialStore.getServer(serverId)
    if (!existing) {
      return { success: false, error: { message: 'Server not found' } }
    }

    const updated: Server = {
      ...existing,
      name: data.name ?? existing.name,
      hostname: data.hostname ?? existing.hostname,
      port: data.port ?? existing.port,
      username: data.username ?? existing.username,
      sslVerify: data.sslVerify ?? existing.sslVerify,
      updatedAt: new Date().toISOString()
    }

    const saved = CredentialStore.saveServer(updated)
    if (!saved) {
      return { success: false, error: { message: 'Failed to update server' } }
    }

    if (data.apiToken) {
      CredentialStore.saveApiToken(serverId, data.apiToken)
    }

    return { success: true, data: updated }
  })

  /**
   * Delete a server
   */
  ipcMain.handle('servers:delete', async (_, serverId: string) => {
    const deleted = CredentialStore.deleteServer(serverId)
    return { success: deleted }
  })

  /**
   * Test server connection
   */
  ipcMain.handle('servers:testConnection', async (_, data: ServerFormData) => {
    const tempServer: Server = {
      id: 'test',
      name: data.name,
      hostname: data.hostname,
      port: data.port,
      username: data.username,
      sslVerify: data.sslVerify,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    const api = new CpanelApiService(tempServer, data.apiToken)
    return await api.testConnection()
  })
}
