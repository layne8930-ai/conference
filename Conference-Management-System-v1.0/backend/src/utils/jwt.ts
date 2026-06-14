import jwt, { SignOptions } from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'dev-secret'
const EXPIRES_IN = (process.env.JWT_EXPIRES_IN || '7d') as SignOptions['expiresIn']

export interface TokenPayload {
  userId: number
  username: string
  role: string
}

export const signToken = (payload: TokenPayload): string =>
  jwt.sign(payload, SECRET, { expiresIn: EXPIRES_IN })

export const verifyToken = (token: string): TokenPayload =>
  jwt.verify(token, SECRET) as TokenPayload
