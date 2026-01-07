import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { ServerFormData } from '@/lib/validations'

export function useServers() {
  return useQuery({
    queryKey: ['servers'],
    queryFn: () => window.api.servers.getAll()
  })
}

export function useServer(serverId: string | null) {
  return useQuery({
    queryKey: ['servers', serverId],
    queryFn: () => (serverId ? window.api.servers.get(serverId) : undefined),
    enabled: !!serverId
  })
}

export function useCreateServer() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: ServerFormData) => window.api.servers.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['servers'] })
    }
  })
}

export function useUpdateServer() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ serverId, data }: { serverId: string; data: Partial<ServerFormData> }) =>
      window.api.servers.update(serverId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['servers'] })
    }
  })
}

export function useDeleteServer() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (serverId: string) => window.api.servers.delete(serverId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['servers'] })
    }
  })
}

export function useTestServerConnection() {
  return useMutation({
    mutationFn: (data: ServerFormData) => window.api.servers.testConnection(data)
  })
}
