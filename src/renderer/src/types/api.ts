export interface CpanelApiResponse<T = unknown> {
  apiversion: number
  func: string
  module: string
  result: {
    data: T
    errors: string[] | null
    messages: string[] | null
    status: 0 | 1
    warnings: string[] | null
  }
}

export interface ApiError {
  message: string
  code?: string
  details?: unknown
}

export interface ApiResult<T> {
  success: boolean
  data?: T
  error?: ApiError
}
