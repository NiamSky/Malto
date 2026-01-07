import Store from 'electron-store'
import { v4 as uuidv4 } from 'uuid'
import type { ActivityLog, ActivityAction } from '../types'

interface ActivityStoreSchema {
  logs: ActivityLog[]
}

const store = new Store<ActivityStoreSchema>({
  name: 'malto-activity',
  defaults: {
    logs: []
  }
})

const MAX_LOGS = 1000 // Keep last 1000 logs

export const ActivityLogService = {
  /**
   * Add a new activity log entry
   */
  addLog(
    action: ActivityAction,
    target: string,
    serverId: string,
    serverName: string,
    status: 'success' | 'failed',
    errorMessage?: string,
    metadata?: Record<string, unknown>
  ): ActivityLog {
    const log: ActivityLog = {
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      action,
      target,
      serverId,
      serverName,
      status,
      errorMessage,
      metadata
    }

    const logs = store.get('logs', [])
    logs.unshift(log) // Add to beginning

    // Trim to max logs
    if (logs.length > MAX_LOGS) {
      logs.length = MAX_LOGS
    }

    store.set('logs', logs)
    return log
  },

  /**
   * Get all activity logs
   */
  getLogs(
    options: {
      limit?: number
      offset?: number
      serverId?: string
      action?: ActivityAction
      status?: 'success' | 'failed'
    } = {}
  ): { logs: ActivityLog[]; total: number } {
    let logs = store.get('logs', [])

    // Filter by serverId
    if (options.serverId) {
      logs = logs.filter((l) => l.serverId === options.serverId)
    }

    // Filter by action
    if (options.action) {
      logs = logs.filter((l) => l.action === options.action)
    }

    // Filter by status
    if (options.status) {
      logs = logs.filter((l) => l.status === options.status)
    }

    const total = logs.length

    // Apply pagination
    const offset = options.offset || 0
    const limit = options.limit || 50
    logs = logs.slice(offset, offset + limit)

    return { logs, total }
  },

  /**
   * Clear all logs
   */
  clearLogs(): void {
    store.set('logs', [])
  },

  /**
   * Clear logs for a specific server
   */
  clearServerLogs(serverId: string): void {
    const logs = store.get('logs', [])
    const filtered = logs.filter((l) => l.serverId !== serverId)
    store.set('logs', filtered)
  },

  /**
   * Export logs to JSON
   */
  exportLogs(): ActivityLog[] {
    return store.get('logs', [])
  }
}
