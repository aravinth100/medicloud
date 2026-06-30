import express from 'express';
import {
  getUserProfile,
  updateUserProfile,
  uploadProfileImage,
  changePassword,
} from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';
import { uploadProfile } from '../middleware/upload.js';

const router = express.Router();

router.use(protect); // protect all profile endpoints

router.route('/profile')
  .get(getUserProfile)
  .put(updateUserProfile);

router.post('/profile-image', uploadProfile.single('image'), uploadProfileImage);
router.put('/change-password', changePassword);

export default router;
