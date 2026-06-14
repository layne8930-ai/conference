import { Router } from 'express'
import { authGuard } from '../middlewares/auth'
import { getProfile, updateProfile, updateRole } from '../controllers/userController'
import { myRegistrations, myTickets } from '../controllers/conferenceController'
import { myApplications } from '../controllers/volunteerController'

const router = Router()

// 所有 /user 路由均需登录
router.use(authGuard)

router.get('/profile', getProfile)
router.put('/profile', updateProfile)
router.put('/role', updateRole)
router.get('/registrations', myRegistrations)
router.get('/tickets', myTickets)
router.get('/applications', myApplications)

export default router
