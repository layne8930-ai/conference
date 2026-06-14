import { Router } from 'express'
import { authGuard } from '../middlewares/auth'
import {
  listConferences, getConference, registerConference,
  cancelRegistration,
} from '../controllers/conferenceController'

const router = Router()

router.get('/', listConferences)
router.get('/:id', getConference)
router.post('/:id/register', authGuard, registerConference)
router.delete('/:id/register', authGuard, cancelRegistration)

export default router
