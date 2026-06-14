import request from './request'
export const getUsers = () => request.get('/admin/users')
export const updateUserRole = (id: number, role: string) => request.put(`/admin/users/${id}/role`, { role })
export const resetUserPassword = (id: number) => request.post(`/admin/users/${id}/reset-password`)
