import express from 'express';
import {
  getDoctors,
  getDoctorById,
  updateAvailability,
} from '../controllers/doctorController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';

const router = express.Router();

router.use(protect); // protect all doctor endpoints

router.get('/', getDoctors);
router.get('/:id', getDoctorById);
router.put('/availability', authorize('doctor'), updateAvailability);

export default router;
