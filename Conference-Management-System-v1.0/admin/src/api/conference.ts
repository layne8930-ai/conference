import request from './request'
export const getConferences = (params?: object) => request.get('/conferences', { params })
export const getConference = (id: number) => request.get(`/conferences/${id}`)
export const createConference = (data: object) => request.post('/admin/conferences', data)
export const updateConference = (id: number, data: object) => request.put(`/admin/conferences/${id}`, data)
export const deleteConference = (id: number) => request.delete(`/admin/conferences/${id}`)
export const getConferenceRegistrations = (id: number) => request.get(`/admin/conferences/${id}/registrations`)
export const getDashboard = () => request.get('/admin/dashboard')
