import request from './request'
import type { UserInfo } from './auth'
import type { Registration } from './conference'

export interface UpdateProfileReq { email?: string }
export interface UpdateRoleReq { role: string }

export const getProfile = () =>
  request<UserInfo>({ method: 'GET', url: '/user/profile' })

export const updateProfile = (data: UpdateProfileReq) =>
  request<UserInfo>({ method: 'PUT', url: '/user/profile', data })

export const updateRole = (data: UpdateRoleReq) =>
  request<UserInfo>({ method: 'PUT', url: '/user/role', data })

// 我的票据（含签到 URL 与签到状态）
export const getMyTickets = () =>
  request<Registration[]>({ method: 'GET', url: '/user/tickets' })
