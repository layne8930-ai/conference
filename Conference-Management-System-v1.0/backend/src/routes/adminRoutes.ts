import { Router } from 'express'
import { adminGuard } from '../middlewares/auth'
import { manualCheckin } from '../controllers/checkinController'
import {
  createConference, updateConference, deleteConference, getConferenceRegistrations,
  createPosition, updatePosition, deletePosition, getPositionApplications,
  approveApplication, rejectApplication,
  listUsers, updateUserRole, resetUserPassword,
  getDashboard,
} from '../controllers/adminController'

const router = Router()

// 全部管理接口需要 admin 权限
router.use(adminGuard)

// 仪表盘
router.get('/dashboard', getDashboard)

// 会议管理
router.post('/conferences', createConference)
router.put('/conferences/:id', updateConference)
router.delete('/conferences/:id', deleteConference)
router.get('/conferences/:id/registrations', getConferenceRegistrations)

// 志愿者岗位管理
router.post('/volunteers', createPosition)
router.put('/volunteers/:id', updatePosition)
router.delete('/volunteers/:id', deletePosition)
router.get('/volunteers/:id/applications', getPositionApplications)

// 申请审批
router.post('/applications/:id/approve', approveApplication)
router.post('/applications/:id/reject', rejectApplication)

// 用户管理
router.get('/users', listUsers)
router.put('/users/:id/role', updateUserRole)
router.post('/users/:id/reset-password', resetUserPassword)

// 手动签到
router.post('/checkin/manual', manualCheckin)

export default router
