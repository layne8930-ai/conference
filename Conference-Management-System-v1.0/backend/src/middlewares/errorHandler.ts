import { Request, Response, NextFunction } from 'express'
import { fail, ErrorCode, BizError } from '../utils/response'

// 404 处理
export function notFound(_req: Request, res: Response) {
  res.status(404).json(fail(ErrorCode.NOT_FOUND, '接口不存在'))
}

// 全局错误处理
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof BizError) {
    return res.status(200).json(fail(err.code, err.message))
  }
  console.error('[Unhandled Error]', err)
  res.status(500).json(fail(ErrorCode.SERVER_ERROR, '服务器内部错误'))
}
