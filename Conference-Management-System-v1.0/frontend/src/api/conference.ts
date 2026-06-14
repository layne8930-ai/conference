import request from './request'

export interface Conference {
  id: number; title: string; description?: string; agenda?: string
  speakers?: string; location: string; startDate: string; endDate: string
  maxAttendees?: number; status: string; registrationCount?: number
}
export interface ListQuery { search?: string; page?: number; size?: number }
export interface PageResult<T> { list: T[]; total: number; page: number; size: number }
export interface Registration {
  id: number; conferenceId: number; status: string
  ticketNumber: string; checkinUrl: string; checkedIn: boolean; checkedInAt?: string
  registeredAt: string; conference: Conference
}

export const getConferences = (params?: ListQuery) =>
  request<PageResult<Conference>>({ method: 'GET', url: '/conferences', params })

export const getConference = (id: number) =>
  request<Conference>({ method: 'GET', url: `/conferences/${id}` })

export const registerConference = (id: number) =>
  request<Registration>({ method: 'POST', url: `/conferences/${id}/register` })

export const cancelRegistration = (id: number) =>
  request<void>({ method: 'DELETE', url: `/conferences/${id}/register` })

export const getMyRegistrations = () =>
  request<Registration[]>({ method: 'GET', url: '/user/registrations' })
