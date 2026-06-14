import { Request, Response, NextFunction } from 'express'
import { prisma } from '../prisma'
import { ok, fail, BizError, ErrorCode } from '../utils/response'
import { AuthedRequest } from '../types'

// POST /api/checkin/verify
export async function verifyCheckin(req: Request, res: Response, next: NextFunction) {
  try {
    const { ticketNumber } = req.body as { ticketNumber: string }
    if (!ticketNumber) throw new BizError(ErrorCode.PARAM_INVALID, '票号不能为空')
    const reg = await prisma.registration.findUnique({
      where: { ticketNumber },
      include: {
        user: { select: { username: true } },
        conference: { select: { title: true } },
      },
    })
    if (!reg) throw new BizError(ErrorCode.NOT_FOUND, '票号无效')
    if (reg.checkedIn) {
      return res.json(ok({
        userName: reg.user.username,
        conferenceTitle: reg.conference.title,
        checkedIn: true,
        checkedInAt: reg.checkedInAt,
      }, '该票已签到'))
    }
    const updated = await prisma.registration.update({
      where: { ticketNumber },
      data: { checkedIn: true, checkedInAt: new Date() },
      include: {
        user: { select: { username: true } },
        conference: { select: { title: true } },
      },
    })
    res.json(ok({
      userName: updated.user.username,
      conferenceTitle: updated.conference.title,
      checkedIn: true,
      checkedInAt: updated.checkedInAt,
    }, '签到成功'))
  } catch (e) { next(e) }
}

// POST /api/admin/checkin/manual （管理员手动签到）
export const manualCheckin = verifyCheckin
