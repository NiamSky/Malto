import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { ActivityAction } from '@/types'

export function useActivityLogs(options?: {
  limit?: number
  offset?: number
  serverId?: string
  action?: ActivityAction
  status?: 'success' | 'failed'
}) {
  return useQuery({
    queryKey: ['activity-logs', options],
    queryFn: () => window.api.activity.getLogs(options)
  })
}

export function useClearActivityLogs() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => window.api.activity.clearLogs(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activity-logs'] })
    }
  })
}

export function useExportActivityLogs() {
  return useMutation({
    mutationFn: () => window.api.activity.exportLogs()
  })
}
