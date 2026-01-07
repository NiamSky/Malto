import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { CreateEmailData, UpdatePasswordData, UpdateQuotaData } from '@/types'

export function useEmailAccounts(serverId: string | null, domain?: string | null) {
  return useQuery({
    queryKey: ['emails', serverId, domain],
    queryFn: async () => {
      if (!serverId) return []
      const result = await window.api.cpanel.listEmails(serverId, domain || undefined)
      if (result.success && result.data) {
        return result.data
      }
      throw new Error(result.error?.message || 'Failed to fetch email accounts')
    },
    enabled: !!serverId
  })
}

export function useCreateEmail(serverId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateEmailData) => window.api.cpanel.createEmail(serverId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emails', serverId] })
    }
  })
}

export function useDeleteEmail(serverId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ email, domain }: { email: string; domain: string }) =>
      window.api.cpanel.deleteEmail(serverId, email, domain),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emails', serverId] })
    }
  })
}

export function useUpdatePassword(serverId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: UpdatePasswordData) => window.api.cpanel.updatePassword(serverId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emails', serverId] })
    }
  })
}

export function useUpdateQuota(serverId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: UpdateQuotaData) => window.api.cpanel.updateQuota(serverId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emails', serverId] })
    }
  })
}

export function useSuspendEmail(serverId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ email, domain }: { email: string; domain: string }) =>
      window.api.cpanel.suspendEmail(serverId, email, domain),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emails', serverId] })
    }
  })
}

export function useUnsuspendEmail(serverId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ email, domain }: { email: string; domain: string }) =>
      window.api.cpanel.unsuspendEmail(serverId, email, domain),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emails', serverId] })
    }
  })
}

export function useBulkDeleteEmails(serverId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (emails: Array<{ email: string; domain: string }>) =>
      window.api.cpanel.bulkDeleteEmails(serverId, emails),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emails', serverId] })
    }
  })
}

export function useBulkSuspendEmails(serverId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (emails: Array<{ email: string; domain: string }>) =>
      window.api.cpanel.bulkSuspendEmails(serverId, emails),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emails', serverId] })
    }
  })
}

export function useBulkUnsuspendEmails(serverId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (emails: Array<{ email: string; domain: string }>) =>
      window.api.cpanel.bulkUnsuspendEmails(serverId, emails),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emails', serverId] })
    }
  })
}

export function useDiskUsage(serverId: string | null) {
  return useQuery({
    queryKey: ['disk-usage', serverId],
    queryFn: async () => {
      if (!serverId) return null
      const result = await window.api.cpanel.getDiskUsage(serverId)
      if (result.success && result.data) {
        return result.data
      }
      return null
    },
    enabled: !!serverId
  })
}
