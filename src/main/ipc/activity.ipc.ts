import { ipcMain } from 'electron'
import { ActivityLogService } from '../services/activity-log'
import type { ActivityAction } from '../types'

export function registerActivityHandlers(): void {
  /**
   * Get activity logs
   */
  ipcMain.handle(
    'activity:getLogs',
    async (
      _,
      options: {
        limit?: number
        offset?: number
        serverId?: string
        action?: ActivityAction
        status?: 'success' | 'failed'
      }
    ) => {
      return ActivityLogService.getLogs(options)
    }
  )

  /**
   * Clear all logs
   */
  ipcMain.handle('activity:clearLogs', async () => {
    ActivityLogService.clearLogs()
    return { success: true }
  })

  /**
   * Clear logs for a specific server
   */
  ipcMain.handle('activity:clearServerLogs', async (_, serverId: string) => {
    ActivityLogService.clearServerLogs(serverId)
    return { success: true }
  })

  /**
   * Export logs
   */
  ipcMain.handle('activity:exportLogs', async () => {
    return ActivityLogService.exportLogs()
  })
}
