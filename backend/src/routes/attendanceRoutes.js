import { Router } from 'express'
import {
  createAttendance,
  getAttendance,
  removeAttendance,
} from '../controllers/attendanceController.js'
import { requireAuth } from '../middleware/requireAuth.js'

const router = Router()

router.use(requireAuth)

router.get('/', getAttendance)
router.post('/', createAttendance)
router.delete('/:id', removeAttendance)

export default router
