import { Router } from 'express';
import {
  getAllStudies,
  getStudyById,
  createStudy,
  getMatchedPatientsForStudy,
} from '../controllers/studyController.js';

const router = Router();

router.route('/').get(getAllStudies).post(createStudy);
router.route('/:id').get(getStudyById);
router.route('/:id/match').get(getMatchedPatientsForStudy);

export default router;