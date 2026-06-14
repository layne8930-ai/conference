import { Response, NextFunction } from 'express'
import { prisma } from '../prisma'
import { ok, BizError, ErrorCode } from '../utils/response'
import { AuthedRequest } from '../types'

// GET /api/conferences  ?search=&page=&size=
export async function listConferences(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const { search = '', page = '1', size = '10' } = req.query as Record<string, string>
    const take = Math.min(Number(size) || 10, 50)
    const skip = (Math.max(Number(page) || 1, 1) - 1) * take
    const where = search ? { title: { contains: search } } : {}
    const [list, total] = await Promise.all([
      prisma.conference.findMany({
        where, take, skip,
        orderBy: { startDate: 'asc' },
        include: { _count: { select: { registrations: true } } },
      }),
      prisma.conference.count({ where }),
    ])
    const mapped = list.map(({ _count, ...c }) => ({ ...c, registrationCount: _count.registrations }))
    res.json(ok({ list: mapped, total, page: Number(page), size: take }))
  } catch (e) { next(e) }
}

// GET /api/conferences/:id
export async function getConference(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id)
    const c = await prisma.conference.findUnique({
      where: { id },
      include: { _count: { select: { registrations: true } } },
    })
    if (!c) throw new BizError(ErrorCode.NOT_FOUND, '会议不存在')
    const { _count, ...rest } = c
    res.json(ok({ ...rest, registrationCount: _count.registrations }))
  } catch (e) { next(e) }
}

// POST /api/conferences/:id/register
export async function registerConference(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.userId
    const conferenceId = Number(req.params.id)
    const conf = await prisma.conference.findUnique({ where: { id: conferenceId }, include: { _count: { select: { registrations: true } } } })
    if (!conf) throw new BizError(ErrorCode.NOT_FOUND, '会议不存在')
    if (conf.maxAttendees && conf._count.registrations >= conf.maxAttendees)
      throw new BizError(ErrorCode.CONFERENCE_FULL, '报名已满')
    const ticketNumber = `TICKET_${Date.now()}_${Math.random().toString(36).slice(2, 8).toUpperCase()}`
    const checkinUrl = `http://localhost:4444/checkin?ticket=${ticketNumber}`
    const [reg] = await prisma.$transaction([
      prisma.registration.create({
        data: { userId, conferenceId, ticketNumber, checkinUrl },
        include: { conference: true },
      }),
      prisma.conference.update({
        where: { id: conferenceId },
        data: { currentCount: { increment: 1 } },
      }),
    ])
    res.json(ok(reg))
  } catch (e: any) {
    if (e?.code === 'P2002') return next(new BizError(ErrorCode.ALREADY_REGISTERED, '您已报名此会议'))
    next(e)
  }
}

// DELETE /api/conferences/:id/register
export async function cancelRegistration(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.userId
    const conferenceId = Number(req.params.id)
    const { count } = await prisma.registration.deleteMany({ where: { userId, conferenceId } })
    if (count > 0) {
      await prisma.conference.update({
        where: { id: conferenceId },
        data: { currentCount: { decrement: count } },
      })
    }
    res.json(ok(null, '已取消报名'))
  } catch (e) { next(e) }
}

// GET /api/user/registrations
export async function myRegistrations(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.userId
    const regs = await prisma.registration.findMany({
      where: { userId },
      include: { conference: true },
      orderBy: { registeredAt: 'desc' },
    })
    res.json(ok(regs))
  } catch (e) { next(e) }
}

// GET /api/user/tickets （含签到信息）
export async function myTickets(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.userId
    const regs = await prisma.registration.findMany({
      where: { userId },
      include: { conference: { select: { id: true, title: true, startDate: true, location: true } } },
      orderBy: { registeredAt: 'desc' },
    })
    res.json(ok(regs))
  } catch (e) { next(e) }
}
