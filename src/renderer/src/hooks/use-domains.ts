import { useQuery } from '@tanstack/react-query'

export function useDomains(serverId: string | null) {
  return useQuery({
    queryKey: ['domains', serverId],
    queryFn: async () => {
      if (!serverId) return []
      const result = await window.api.cpanel.listDomains(serverId)
      if (result.success && result.data) {
        return result.data
      }
      throw new Error(result.error?.message || 'Failed to fetch domains')
    },
    enabled: !!serverId
  })
}
