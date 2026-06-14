import { Response, NextFunction } from 'express'
import { prisma } from '../prisma'
import { ok, BizError, ErrorCode } from '../utils/response'
import { AuthedRequest } from '../types'

// GET /api/volunteers
export async function listPositions(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const positions = await prisma.volunteerPosition.findMany({
      include: { conference: { select: { id: true, title: true } } },
      orderBy: { id: 'asc' },
    })
    res.json(ok(positions))
  } catch (e) { next(e) }
}

// GET /api/volunteers/:id
export async function getPosition(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id)
    const pos = await prisma.volunteerPosition.findUnique({
      where: { id },
      include: { conference: { select: { id: true, title: true } } },
    })
    if (!pos) throw new BizError(ErrorCode.NOT_FOUND, '岗位不存在')
    res.json(ok(pos))
  } catch (e) { next(e) }
}

// POST /api/volunteers/:id/apply
export async function applyPosition(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.userId
    const positionId = Number(req.params.id)
    const pos = await prisma.volunteerPosition.findUnique({ where: { id: positionId } })
    if (!pos) throw new BizError(ErrorCode.NOT_FOUND, '岗位不存在')
    if (pos.currentCount >= pos.maxCount) throw new BizError(ErrorCode.POSITION_FULL, '岗位已满')

    const app = await prisma.application.create({
      data: { userId, positionId },
      include: { position: { include: { conference: { select: { id: true, title: true } } } } },
    })
    await prisma.volunteerPosition.update({
      where: { id: positionId },
      data: { currentCount: { increment: 1 } },
    })
    res.json(ok(app))
  } catch (e: any) {
    if (e?.code === 'P2002') return next(new BizError(ErrorCode.ALREADY_APPLIED, '您已申请此岗位'))
    next(e)
  }
}

// GET /api/user/applications
export async function myApplications(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.userId
    const apps = await prisma.application.findMany({
      where: { userId },
      include: { position: { include: { conference: { select: { id: true, title: true } } } } },
      orderBy: { appliedAt: 'desc' },
    })
    res.json(ok(apps))
  } catch (e) { next(e) }
}
