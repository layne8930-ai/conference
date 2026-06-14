// 统一响应格式与错误码
export const SUCCESS = 0

export const ErrorCode = {
  // 通用
  PARAM_INVALID: 40001,
  UNAUTHORIZED: 40101,
  FORBIDDEN: 40301,
  NOT_FOUND: 40401,
  // 业务
  USER_EXISTS: 40010,
  USER_NOT_FOUND: 40011,
  PASSWORD_WRONG: 40012,
  ALREADY_REGISTERED: 40020,
  CONFERENCE_FULL: 40021,
  POSITION_FULL: 40022,
  ALREADY_APPLIED: 40023,
  // 服务端
  SERVER_ERROR: 50000,
} as const

export interface ApiResponse<T = unknown> {
  code: number
  message: string
  data: T | null
}

export const ok = <T>(data: T, message = 'success'): ApiResponse<T> =>
  ({ code: SUCCESS, message, data })

export const fail = (code: number, message: string): ApiResponse<null> =>
  ({ code, message, data: null })

export class BizError extends Error {
  code: number
  constructor(code: number, message: string) {
    super(message)
    this.code = code
  }
}
