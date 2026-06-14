import request from './request'

export interface VolunteerPosition {
  id: number; title: string; description?: string; requirements?: string
  maxCount: number; currentCount: number; conferenceId: number; conference?: { id: number; title: string }
}
export interface Application {
  id: number; positionId: number; status: string; appliedAt: string
  position: VolunteerPosition
}

export const getPositions = () =>
  request<VolunteerPosition[]>({ method: 'GET', url: '/volunteers' })

export const getPosition = (id: number) =>
  request<VolunteerPosition>({ method: 'GET', url: `/volunteers/${id}` })

export const applyPosition = (id: number) =>
  request<Application>({ method: 'POST', url: `/volunteers/${id}/apply` })

export const getMyApplications = () =>
  request<Application[]>({ method: 'GET', url: '/user/applications' })
