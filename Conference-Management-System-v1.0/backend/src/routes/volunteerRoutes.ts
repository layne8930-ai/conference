import { Router } from 'express'
import { authGuard } from '../middlewares/auth'
import { listPositions, getPosition, applyPosition } from '../controllers/volunteerController'

const router = Router()

router.get('/', listPositions)
router.get('/:id', getPosition)
router.post('/:id/apply', authGuard, applyPosition)

export default router
