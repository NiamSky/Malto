import axios, { AxiosInstance, AxiosError } from 'axios'
import https from 'https'
import type {
  Server,
  EmailAccount,
  CreateEmailData,
  UpdatePasswordData,
  UpdateQuotaData,
  EmailDomain,
  CpanelApiResponse,
  ApiResult
} from '../types'
import { CredentialStore } from './credential-store'

interface CpanelEmailPop {
  email: string
  user: string
  domain: string
  humandiskquota?: string
  diskquota?: string | number
  diskused?: string | number
  diskusedpercent?: number
  suspended_login?: number
  hold_outgoing?: number
  suspended_incoming?: number
}

interface CpanelDomainData {
  domain: string
  main_domain?: boolean
}

export class CpanelApiService {
  private client: AxiosInstance

  constructor(server: Server, apiToken: string) {

    this.client = axios.create({
      baseURL: `https://${server.hostname}:${server.port}`,
      headers: {
        Authorization: `cpanel ${server.username}:${apiToken}`
      },
      httpsAgent: new https.Agent({
        rejectUnauthorized: server.sslVerify
      }),
      timeout: 30000
    })
  }

  private async execute<T>(module: string, func: string, params: Record<string, unknown> = {}): Promise<ApiResult<T>> {
    try {
      const queryParams = new URLSearchParams()
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, String(value))
        }
      })

      const url = `/execute/${module}/${func}?${queryParams.toString()}`
      const response = await this.client.get<CpanelApiResponse<T>>(url)

      if (response.data.result.status === 1) {
        return {
          success: true,
          data: response.data.result.data
        }
      } else {
        const errors = response.data.result.errors || ['Unknown error']
        return {
          success: false,
          error: {
            message: errors.join(', '),
            details: response.data.result
          }
        }
      }
    } catch (error) {
      const axiosError = error as AxiosError
      let message = 'Failed to connect to cPanel'

      if (axiosError.response) {
        message = `cPanel API error: ${axiosError.response.status} ${axiosError.response.statusText}`
      } else if (axiosError.code === 'ECONNREFUSED') {
        message = 'Connection refused. Check hostname and port.'
      } else if (axiosError.code === 'ENOTFOUND') {
        message = 'Hostname not found. Check the server address.'
      } else if (axiosError.code === 'ETIMEDOUT') {
        message = 'Connection timed out. Check network connectivity.'
      } else if (axiosError.message) {
        message = axiosError.message
      }

      return {
        success: false,
        error: {
          message,
          code: axiosError.code,
          details: axiosError.response?.data
        }
      }
    }
  }

  /**
   * Test connection to cPanel
   */
  async testConnection(): Promise<ApiResult<{ domains: string[] }>> {
    const result = await this.listDomains()
    if (result.success && result.data) {
      return {
        success: true,
        data: {
          domains: result.data.map((d) => d.domain)
        }
      }
    }
    return {
      success: false,
      error: result.error
    }
  }

  /**
   * List all domains for this cPanel account
   */
  async listDomains(): Promise<ApiResult<EmailDomain[]>> {
    const result = await this.execute<CpanelDomainData[]>('DomainInfo', 'list_domains')
    
    if (result.success && result.data) {
      // The API returns an object with main_domain, addon_domains, etc.
      // We need to handle both formats
      const data = result.data as unknown as {
        main_domain?: string
        addon_domains?: string[]
        parked_domains?: string[]
        sub_domains?: string[]
      }

      const domains: EmailDomain[] = []
      
      if (data.main_domain) {
        domains.push({ domain: data.main_domain, main: true })
      }
      
      if (Array.isArray(data.addon_domains)) {
        data.addon_domains.forEach((d) => domains.push({ domain: d, main: false }))
      }
      
      if (Array.isArray(data.parked_domains)) {
        data.parked_domains.forEach((d) => domains.push({ domain: d, main: false }))
      }

      return { success: true, data: domains }
    }

    return result as ApiResult<EmailDomain[]>
  }

  /**
   * List email accounts with disk usage
   */
  async listEmailAccounts(domain?: string): Promise<ApiResult<EmailAccount[]>> {
    const params: Record<string, unknown> = {}
    if (domain) {
      params.domain = domain
    }

    const result = await this.execute<CpanelEmailPop[]>('Email', 'list_pops_with_disk', params)

    if (result.success && result.data) {
      const accounts: EmailAccount[] = result.data.map((pop) => ({
        email: pop.email,
        user: pop.user,
        domain: pop.domain,
        quota: this.parseQuota(pop.diskquota),
        quotaUsed: this.parseBytes(pop.diskused),
        suspended: pop.suspended_login === 1,
        holdIncoming: pop.suspended_incoming === 1,
        holdOutgoing: pop.hold_outgoing === 1
      }))
      return { success: true, data: accounts }
    }

    return result as ApiResult<EmailAccount[]>
  }

  /**
   * Create a new email account
   */
  async createEmailAccount(data: CreateEmailData): Promise<ApiResult<void>> {
    const result = await this.execute<null>('Email', 'add_pop', {
      email: data.username,
      password: data.password,
      quota: data.quota === 0 ? 0 : data.quota,
      domain: data.domain
    })

    return {
      success: result.success,
      error: result.error
    }
  }

  /**
   * Delete an email account
   */
  async deleteEmailAccount(email: string, domain: string): Promise<ApiResult<void>> {
    const user = email.split('@')[0]
    const result = await this.execute<null>('Email', 'delete_pop', {
      email: user,
      domain
    })

    return {
      success: result.success,
      error: result.error
    }
  }

  /**
   * Update email account password
   */
  async updatePassword(data: UpdatePasswordData): Promise<ApiResult<void>> {
    const user = data.email.split('@')[0]
    const result = await this.execute<null>('Email', 'passwd_pop', {
      email: user,
      password: data.password,
      domain: data.domain
    })

    return {
      success: result.success,
      error: result.error
    }
  }

  /**
   * Update email account quota
   */
  async updateQuota(data: UpdateQuotaData): Promise<ApiResult<void>> {
    const user = data.email.split('@')[0]
    const result = await this.execute<null>('Email', 'edit_pop_quota', {
      email: user,
      domain: data.domain,
      quota: data.quota === 0 ? 0 : data.quota
    })

    return {
      success: result.success,
      error: result.error
    }
  }

  /**
   * Suspend email account login
   */
  async suspendEmailAccount(email: string, domain: string): Promise<ApiResult<void>> {
    const user = email.split('@')[0]
    const result = await this.execute<null>('Email', 'suspend_login', {
      email: user,
      domain
    })

    return {
      success: result.success,
      error: result.error
    }
  }

  /**
   * Unsuspend email account login
   */
  async unsuspendEmailAccount(email: string, domain: string): Promise<ApiResult<void>> {
    const user = email.split('@')[0]
    const result = await this.execute<null>('Email', 'unsuspend_login', {
      email: user,
      domain
    })

    return {
      success: result.success,
      error: result.error
    }
  }

  /**
   * Get disk usage for email
   */
  async getDiskUsage(): Promise<ApiResult<{ used: number; available: number }>> {
    const result = await this.execute<{ megabytes_used: number; megabytes_limit: number }>(
      'Email',
      'get_disk_usage'
    )

    if (result.success && result.data) {
      return {
        success: true,
        data: {
          used: result.data.megabytes_used || 0,
          available: result.data.megabytes_limit || 0
        }
      }
    }

    return {
      success: false,
      error: result.error || { message: 'Failed to get disk usage' }
    }
  }

  private parseQuota(quota: string | number | undefined): number {
    if (quota === undefined || quota === 'unlimited' || quota === 0 || quota === '0') {
      return 0 // 0 means unlimited
    }
    if (typeof quota === 'number') {
      return quota
    }
    const parsed = parseInt(quota, 10)
    return isNaN(parsed) ? 0 : parsed
  }

  private parseBytes(bytes: string | number | undefined): number {
    if (bytes === undefined) return 0
    if (typeof bytes === 'number') return Math.round(bytes / (1024 * 1024)) // Convert to MB
    const parsed = parseFloat(bytes)
    return isNaN(parsed) ? 0 : Math.round(parsed / (1024 * 1024))
  }
}

/**
 * Create a cPanel API service for a server
 */
export function createCpanelService(serverId: string): CpanelApiService | null {
  const server = CredentialStore.getServer(serverId)
  if (!server) {
    console.error(`Server not found: ${serverId}`)
    return null
  }

  const apiToken = CredentialStore.getApiToken(serverId)
  if (!apiToken) {
    console.error(`API token not found for server: ${serverId}`)
    return null
  }

  return new CpanelApiService(server, apiToken)
}
