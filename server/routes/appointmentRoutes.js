import express from 'express';
import {
  createAppointment,
  getAppointments,
  getAppointmentById,
  updateAppointmentStatus,
  deleteAppointment,
} from '../controllers/appointmentController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';

const router = express.Router();

router.use(protect); // protect all appointment endpoints

router.route('/')
  .get(getAppointments)
  .post(authorize('patient'), createAppointment);

router.route('/:id')
  .get(getAppointmentById)
  .delete(deleteAppointment);

router.put('/:id/status', updateAppointmentStatus);

export default router;
