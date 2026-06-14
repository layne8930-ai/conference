import request from './request'

export interface LoginReq { username: string; password: string }
export interface RegisterReq { username: string; password: string; email?: string }
export interface AuthData { token: string; user: UserInfo }
export interface UserInfo {
  id: number; username: string; email?: string; role: string; createdAt: string
}

export const login = (data: LoginReq) =>
  request<AuthData>({ method: 'POST', url: '/auth/login', data })

export const register = (data: RegisterReq) =>
  request<AuthData>({ method: 'POST', url: '/auth/register', data })
