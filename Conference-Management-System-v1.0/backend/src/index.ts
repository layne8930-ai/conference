import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import authRoutes from './routes/authRoutes'
import conferenceRoutes from './routes/conferenceRoutes'
import volunteerRoutes from './routes/volunteerRoutes'
import userRoutes from './routes/userRoutes'
import checkinRoutes from './routes/checkinRoutes'
import adminRoutes from './routes/adminRoutes'
import { notFound, errorHandler } from './middlewares/errorHandler'
import { ok } from './utils/response'

const app = express()
const PORT = Number(process.env.PORT) || 3333
// 支持多个来源（用户端 4444 + 管理后台 4445），逗号分隔
const CORS_ORIGIN = (process.env.CORS_ORIGIN || 'http://localhost:4444,http://localhost:4445')
  .split(',')
  .map((s) => s.trim())

app.use(cors({ origin: CORS_ORIGIN, credentials: true }))
app.use(express.json())

// 健康检查
app.get('/api/health', (_req, res) => res.json(ok({ status: 'up', time: new Date().toISOString() })))

// 业务路由
app.use('/api/auth', authRoutes)
app.use('/api/conferences', conferenceRoutes)
app.use('/api/volunteers', volunteerRoutes)
app.use('/api/user', userRoutes)
app.use('/api/checkin', checkinRoutes)
app.use('/api/admin', adminRoutes)

// 404 与错误处理（必须放在最后）
app.use(notFound)
app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`🚀 后端已启动: http://localhost:${PORT}/api`)
  console.log(`🌐 允许跨域来源: ${CORS_ORIGIN}`)
})
