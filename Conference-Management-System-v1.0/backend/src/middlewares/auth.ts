import { Response, NextFunction } from 'express'
import { verifyToken } from '../utils/jwt'
import { fail, ErrorCode } from '../utils/response'
import { AuthedRequest } from '../types'

// JWT 鉴权中间件
export function authGuard(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json(fail(ErrorCode.UNAUTHORIZED, '未登录或令牌缺失'))
  }
  const token = header.slice(7)
  try {
    const payload = verifyToken(token)
    req.user = { userId: payload.userId, username: payload.username, role: payload.role }
    next()
  } catch {
    return res.status(401).json(fail(ErrorCode.UNAUTHORIZED, '登录已过期，请重新登录'))
  }
}

// 管理员鉴权：先校验登录，再校验 role === 'admin'
export function adminGuard(req: AuthedRequest, res: Response, next: NextFunction) {
  authGuard(req, res, () => {
    if (req.user?.role !== 'admin') {
      return res.status(403).json(fail(ErrorCode.FORBIDDEN, '需要管理员权限'))
    }
    next()
  })
}
