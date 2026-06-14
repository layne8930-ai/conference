import request from './request'
export const verifyCheckin = (ticketNumber: string) =>
  request.post('/checkin/verify', { ticketNumber })
export const manualCheckin = (ticketNumber: string) =>
  request.post('/admin/checkin/manual', { ticketNumber })
