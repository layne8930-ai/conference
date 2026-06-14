import { Router } from 'express'
import { verifyCheckin } from '../controllers/checkinController'

const router = Router()
router.post('/verify', verifyCheckin)

export default router
