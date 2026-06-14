import { Request, Response, NextFunction } from 'express'
import { ZodSchema } from 'zod'
import { fail, ErrorCode } from '../utils/response'

// 校验 req.body，校验通过后用解析结果覆盖 body
export const validateBody = (schema: ZodSchema) =>
  (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body)
    if (!result.success) {
      const msg = result.error.issues.map((i) => i.message).join('；')
      return res.status(400).json(fail(ErrorCode.PARAM_INVALID, msg || '参数校验失败'))
    }
    req.body = result.data
    next()
  }
