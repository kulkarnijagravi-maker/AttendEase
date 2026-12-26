import { Router } from 'express'
import {
  createSubject,
  deleteSubject,
  getSubjects,
  updateSubject,
} from '../controllers/subjectController.js'
import { requireAuth } from '../middleware/requireAuth.js'

const router = Router()

router.use(requireAuth)

router.get('/', getSubjects)
router.post('/', createSubject)
router.patch('/:id', updateSubject)
router.delete('/:id', deleteSubject)

export default router
