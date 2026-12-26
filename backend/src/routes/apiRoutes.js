import { Router } from 'express'
import { getHealth } from '../controllers/healthController.js'
import authRoutes from './authRoutes.js'
import attendanceRoutes from './attendanceRoutes.js'
import subjectRoutes from './subjectRoutes.js'

const router = Router()

router.get('/health', getHealth)
router.use('/auth', authRoutes)
router.use('/attendance', attendanceRoutes)
router.use('/subjects', subjectRoutes)

export default router
