import { Response, NextFunction } from 'express'
import { z } from 'zod'
import { prisma } from '../prisma'
import { ok, BizError, ErrorCode } from '../utils/response'
import { AuthedRequest } from '../types'

function safeUser(u: { id: number; username: string; email: string | null; role: string; createdAt: Date }) {
  return { id: u.id, username: u.username, email: u.email, role: u.role, createdAt: u.createdAt }
}

// GET /api/user/profile
export async function getProfile(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user!.userId } })
    if (!user) throw new BizError(ErrorCode.USER_NOT_FOUND, '用户不存在')
    res.json(ok(safeUser(user)))
  } catch (e) { next(e) }
}

// PUT /api/user/profile
export async function updateProfile(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const schema = z.object({ email: z.string().email().optional().or(z.literal('')) })
    const { email } = schema.parse(req.body)
    const user = await prisma.user.update({
      where: { id: req.user!.userId },
      data: { email: email || null },
    })
    res.json(ok(safeUser(user)))
  } catch (e) { next(e) }
}

// PUT /api/user/role
export async function updateRole(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const schema = z.object({ role: z.enum(['user', 'attendee', 'volunteer']) })
    const { role } = schema.parse(req.body)
    const user = await prisma.user.update({ where: { id: req.user!.userId }, data: { role } })
    res.json(ok(safeUser(user)))
  } catch (e) { next(e) }
}
