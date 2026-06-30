import express from 'express';
import {
  createPrescription,
  getPrescriptions,
  getPrescriptionById,
  downloadPrescription,
} from '../controllers/prescriptionController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';

const router = express.Router();

router.use(protect); // protect all prescription endpoints

router.route('/')
  .get(getPrescriptions)
  .post(authorize('doctor'), createPrescription);

router.get('/:id', getPrescriptionById);
router.get('/:id/download', downloadPrescription);

export default router;
