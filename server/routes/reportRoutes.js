import express from 'express';
import {
  uploadReport,
  getReports,
  downloadReport,
  deleteReport,
} from '../controllers/reportController.js';
import { protect } from '../middleware/auth.js';
import { uploadReport as uploadMiddleware } from '../middleware/upload.js';

const router = express.Router();

router.use(protect); // protect all report endpoints

router.route('/')
  .get(getReports)
  .post(uploadMiddleware.single('file'), uploadReport);

router.get('/:id/download', downloadReport);
router.delete('/:id', deleteReport);

export default router;
