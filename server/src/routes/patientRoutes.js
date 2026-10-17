import { Router } from 'express';
import { getAllPatients, ingestPatientRecord } from '../controllers/patientController.js';

const router = Router();

router.route('/').get(getAllPatients).post(ingestPatientRecord);

export default router;