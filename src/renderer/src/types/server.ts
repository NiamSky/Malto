export interface Server {
  id: string
  name: string
  hostname: string
  port: number
  username: string
  sslVerify: boolean
  createdAt: string
  updatedAt: string
}

export interface ServerFormData {
  name: string
  hostname: string
  port: number
  username: string
  apiToken: string
  sslVerify: boolean
}

export interface ServerConnectionTest {
  success: boolean
  message: string
  domains?: string[]
}
