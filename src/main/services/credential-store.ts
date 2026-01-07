import { safeStorage } from 'electron'
import Store from 'electron-store'
import type { Server } from '../types'

interface StoreSchema {
  servers: Server[]
}

const store = new Store<StoreSchema>({
  name: 'malto-config',
  defaults: {
    servers: []
  }
})

// Separate store for encrypted credentials
const credentialStore = new Store({
  name: 'malto-credentials',
  defaults: {}
})

export const CredentialStore = {
  /**
   * Check if encryption is available
   */
  isEncryptionAvailable(): boolean {
    return safeStorage.isEncryptionAvailable()
  },

  /**
   * Save encrypted API token for a server
   */
  saveApiToken(serverId: string, token: string): boolean {
    try {
      if (safeStorage.isEncryptionAvailable()) {
        const encrypted = safeStorage.encryptString(token)
        credentialStore.set(`token_${serverId}`, encrypted.toString('base64'))
        return true
      } else {
        // Fallback: store as plain text (not recommended for production)
        console.warn('Encryption not available, storing token in plain text')
        credentialStore.set(`token_plain_${serverId}`, token)
        return true
      }
    } catch (error) {
      console.error('Failed to save API token:', error)
      return false
    }
  },

  /**
   * Get decrypted API token for a server
   */
  getApiToken(serverId: string): string | null {
    try {
      if (safeStorage.isEncryptionAvailable()) {
        const encrypted = credentialStore.get(`token_${serverId}`) as string | undefined
        if (!encrypted) return null
        const buffer = Buffer.from(encrypted, 'base64')
        return safeStorage.decryptString(buffer)
      } else {
        // Fallback: get plain text token
        return (credentialStore.get(`token_plain_${serverId}`) as string) || null
      }
    } catch (error) {
      console.error('Failed to get API token:', error)
      return null
    }
  },

  /**
   * Delete API token for a server
   */
  deleteApiToken(serverId: string): boolean {
    try {
      credentialStore.delete(`token_${serverId}`)
      credentialStore.delete(`token_plain_${serverId}`)
      return true
    } catch (error) {
      console.error('Failed to delete API token:', error)
      return false
    }
  },

  /**
   * Get all servers (without API tokens)
   */
  getServers(): Server[] {
    return store.get('servers', [])
  },

  /**
   * Get a single server by ID
   */
  getServer(serverId: string): Server | undefined {
    const servers = store.get('servers', [])
    return servers.find((s) => s.id === serverId)
  },

  /**
   * Save a server (creates or updates)
   */
  saveServer(server: Server): boolean {
    try {
      const servers = store.get('servers', [])
      const index = servers.findIndex((s) => s.id === server.id)
      if (index >= 0) {
        servers[index] = server
      } else {
        servers.push(server)
      }
      store.set('servers', servers)
      return true
    } catch (error) {
      console.error('Failed to save server:', error)
      return false
    }
  },

  /**
   * Delete a server and its credentials
   */
  deleteServer(serverId: string): boolean {
    try {
      const servers = store.get('servers', [])
      const filtered = servers.filter((s) => s.id !== serverId)
      store.set('servers', filtered)
      this.deleteApiToken(serverId)
      return true
    } catch (error) {
      console.error('Failed to delete server:', error)
      return false
    }
  }
}
