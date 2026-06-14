import { Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import { prisma } from '../prisma'
import { hashPassword, comparePassword } from '../utils/bcrypt'
import { signToken } from '../utils/jwt'
import { ok, fail, BizError, ErrorCode } from '../utils/response'

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
})

const registerSchema = z.object({
  username: z.string().min(3, '用户名至少 3 个字符'),
  password: z.string().min(6, '密码至少 6 个字符'),
  email: z.string().email().optional().or(z.literal('')),
})

function safeUser(u: { id: number; username: string; email: string | null; role: string; createdAt: Date }) {
  return { id: u.id, username: u.username, email: u.email, role: u.role, createdAt: u.createdAt }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { username, password } = loginSchema.parse(req.body)
    const user = await prisma.user.findUnique({ where: { username } })
    if (!user) throw new BizError(ErrorCode.USER_NOT_FOUND, '用户不存在')
    const ok_ = await comparePassword(password, user.password)
    if (!ok_) throw new BizError(ErrorCode.PASSWORD_WRONG, '密码错误')
    const token = signToken({ userId: user.id, username: user.username, role: user.role })
    res.json(ok({ token, user: safeUser(user) }))
  } catch (e) { next(e) }
}

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const data = registerSchema.parse(req.body)
    const exists = await prisma.user.findUnique({ where: { username: data.username } })
    if (exists) throw new BizError(ErrorCode.USER_EXISTS, '用户名已存在')
    const hashed = await hashPassword(data.password)
    const user = await prisma.user.create({
      data: { username: data.username, password: hashed, email: data.email || null },
    })
    const token = signToken({ userId: user.id, username: user.username, role: user.role })
    res.json(ok({ token, user: safeUser(user) }))
  } catch (e) { next(e) }
}
