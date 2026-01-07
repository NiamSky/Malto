export interface EmailAccount {
  email: string
  user: string
  domain: string
  quota: number // in MB, 0 = unlimited
  quotaUsed: number // in MB
  suspended: boolean
  holdIncoming: boolean
  holdOutgoing: boolean
}

export interface CreateEmailData {
  username: string
  domain: string
  password: string
  quota: number // in MB, 0 = unlimited
}

export interface UpdatePasswordData {
  email: string
  domain: string
  password: string
}

export interface UpdateQuotaData {
  email: string
  domain: string
  quota: number
}

export interface DiskUsage {
  domain: string
  totalUsed: number // in bytes
  accountCount: number
}

export interface EmailDomain {
  domain: string
  main: boolean
}
