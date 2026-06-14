import { Response, NextFunction } from 'express'
import { z } from 'zod'
import { prisma } from '../prisma'
import { ok, BizError, ErrorCode } from '../utils/response'
import { AuthedRequest } from '../types'
import { hashPassword } from '../utils/bcrypt'

const confSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  agenda: z.string().optional(),
  speakers: z.string().optional(),
  location: z.string().min(1),
  startDate: z.string(),
  endDate: z.string(),
  maxAttendees: z.number().int().positive().optional(),
  status: z.enum(['upcoming', 'ongoing', 'ended']).optional(),
})

const posSchema = z.object({
  conferenceId: z.number().int().positive(),
  title: z.string().min(1),
  description: z.string().optional(),
  requirements: z.string().optional(),
  maxCount: z.number().int().positive(),
})

// ── 会议 ──────────────────────────────
export async function createConference(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const data = confSchema.parse(req.body)
    const conf = await prisma.conference.create({
      data: { ...data, startDate: new Date(data.startDate), endDate: new Date(data.endDate) },
    })
    res.json(ok(conf))
  } catch (e) { next(e) }
}

export async function updateConference(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id)
    const data = confSchema.partial().parse(req.body)
    const conf = await prisma.conference.update({
      where: { id },
      data: {
        ...data,
        ...(data.startDate ? { startDate: new Date(data.startDate) } : {}),
        ...(data.endDate ? { endDate: new Date(data.endDate) } : {}),
      },
    })
    res.json(ok(conf))
  } catch (e) { next(e) }
}

export async function deleteConference(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id)
    await prisma.registration.deleteMany({ where: { conferenceId: id } })
    await prisma.conference.delete({ where: { id } })
    res.json(ok(null, '删除成功'))
  } catch (e) { next(e) }
}

export async function getConferenceRegistrations(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id)
    const regs = await prisma.registration.findMany({
      where: { conferenceId: id },
      include: {
        user: { select: { id: true, username: true } },
        conference: { select: { id: true, title: true } },
      },
      orderBy: { registeredAt: 'desc' },
    })
    res.json(ok(regs))
  } catch (e) { next(e) }
}

// ── 志愿者岗位 ────────────────────────
export async function createPosition(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const data = posSchema.parse(req.body)
    const pos = await prisma.volunteerPosition.create({ data })
    res.json(ok(pos))
  } catch (e) { next(e) }
}

export async function updatePosition(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id)
    const data = posSchema.partial().parse(req.body)
    const pos = await prisma.volunteerPosition.update({ where: { id }, data })
    res.json(ok(pos))
  } catch (e) { next(e) }
}

export async function deletePosition(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id)
    await prisma.application.deleteMany({ where: { positionId: id } })
    await prisma.volunteerPosition.delete({ where: { id } })
    res.json(ok(null, '删除成功'))
  } catch (e) { next(e) }
}

export async function getPositionApplications(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id)
    const apps = await prisma.application.findMany({
      where: { positionId: id },
      include: { user: { select: { id: true, username: true } } },
      orderBy: { appliedAt: 'desc' },
    })
    res.json(ok(apps))
  } catch (e) { next(e) }
}

export async function approveApplication(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const app = await prisma.application.update({
      where: { id: Number(req.params.id) }, data: { status: 'approved' },
    })
    res.json(ok(app))
  } catch (e) { next(e) }
}

export async function rejectApplication(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const app = await prisma.application.update({
      where: { id: Number(req.params.id) }, data: { status: 'rejected' },
    })
    res.json(ok(app))
  } catch (e) { next(e) }
}

// ── 用户管理 ──────────────────────────
export async function listUsers(_req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, username: true, email: true, role: true, createdAt: true },
      orderBy: { id: 'asc' },
    })
    res.json(ok(users))
  } catch (e) { next(e) }
}

export async function updateUserRole(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const schema = z.object({ role: z.enum(['user', 'attendee', 'volunteer', 'admin']) })
    const { role } = schema.parse(req.body)
    const user = await prisma.user.update({
      where: { id: Number(req.params.id) }, data: { role },
      select: { id: true, username: true, email: true, role: true, createdAt: true },
    })
    res.json(ok(user))
  } catch (e) { next(e) }
}

export async function resetUserPassword(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const newPassword = await hashPassword('123456')
    await prisma.user.update({ where: { id: Number(req.params.id) }, data: { password: newPassword } })
    res.json(ok(null, '密码已重置为 123456'))
  } catch (e) { next(e) }
}

// ── 仪表盘统计 ────────────────────────
export async function getDashboard(_req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const today = new Date(); today.setHours(0, 0, 0, 0)
    const [conferences, registrations, applications, todayCheckins] = await Promise.all([
      prisma.conference.count(),
      prisma.registration.count(),
      prisma.application.count(),
      prisma.registration.count({ where: { checkedIn: true, checkedInAt: { gte: today } } }),
    ])
    const recent = await prisma.registration.findMany({
      take: 5, orderBy: { registeredAt: 'desc' },
      include: {
        user: { select: { username: true } },
        conference: { select: { title: true } },
      },
    })
    res.json(ok({ conferences, registrations, applications, todayCheckins, recent }))
  } catch (e) { next(e) }
}
