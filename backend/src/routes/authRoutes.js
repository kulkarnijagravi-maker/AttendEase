import { Router } from 'express'
import {
  getCurrentUser,
  loginWithGoogle,
  logout,
} from '../controllers/authController.js'
import { requireAuth } from '../middleware/requireAuth.js'

const router = Router()

router.post('/google', loginWithGoogle)
router.get('/me', requireAuth, getCurrentUser)
router.post('/logout', logout)

export default router
