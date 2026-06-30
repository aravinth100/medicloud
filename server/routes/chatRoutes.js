import express from 'express';
import {
  sendMessage,
  getConversation,
  getRecentChats,
} from '../controllers/chatController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect); // protect all chat endpoints

router.post('/', sendMessage);
router.get('/recent', getRecentChats);
router.get('/conversation/:userId', getConversation);

export default router;
