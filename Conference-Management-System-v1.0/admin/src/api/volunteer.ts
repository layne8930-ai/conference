import request from './request'
export const getPositions = (params?: object) => request.get('/volunteers', { params })
export const createPosition = (data: object) => request.post('/admin/volunteers', data)
export const updatePosition = (id: number, data: object) => request.put(`/admin/volunteers/${id}`, data)
export const deletePosition = (id: number) => request.delete(`/admin/volunteers/${id}`)
export const getPositionApplications = (id: number) => request.get(`/admin/volunteers/${id}/applications`)
export const approveApplication = (id: number) => request.post(`/admin/applications/${id}/approve`)
export const rejectApplication = (id: number) => request.post(`/admin/applications/${id}/reject`)
