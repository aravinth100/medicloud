import Message from '../models/Message.js';
import User from '../models/User.js';

// @desc    Send a message
// @route   POST /api/chat
// @access  Private
export const sendMessage = async (req, res, next) => {
  try {
    const { receiverId, message } = req.body;
    const senderId = req.user.id;

    if (!receiverId || !message) {
      res.statusCode = 400;
      throw new Error('Receiver ID and message content are required');
    }

    const newMessage = await Message.create({
      senderId,
      receiverId,
      message,
    });

    // Populate user info for responses if needed
    const populated = await Message.findById(newMessage._id)
      .populate('senderId', 'firstName lastName profileImage')
      .populate('receiverId', 'firstName lastName profileImage');

    // Trigger Socket.io event if active
    const io = req.app.get('socketio');
    if (io) {
      // Find the receiver's socket ID from active connections and emit
      // We can emit to room or direct user
      const roomId = [senderId, receiverId].sort().join('_');
      io.to(roomId).emit('receive_message', populated);
    }

    res.status(201).json({
      success: true,
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get conversation between two users
// @route   GET /api/chat/conversation/:userId
// @access  Private
export const getConversation = async (req, res, next) => {
  try {
    const senderId = req.user.id;
    const receiverId = req.params.userId;

    const messages = await Message.find({
      $or: [
        { senderId, receiverId },
        { senderId: receiverId, receiverId: senderId },
      ],
    })
      .populate('senderId', 'firstName lastName profileImage')
      .populate('receiverId', 'firstName lastName profileImage')
      .sort({ createdAt: 1 });

    // Mark messages sent by the other user as read
    await Message.updateMany(
      { senderId: receiverId, receiverId: senderId, read: false },
      { read: true }
    );

    res.json({
      success: true,
      data: messages,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get recent chat users list with last message preview
// @route   GET /api/chat/recent
// @access  Private
export const getRecentChats = async (req, res, next) => {
  try {
    const currentUserId = req.user.id;

    // Get all messages where user is either sender or receiver
    const messages = await Message.find({
      $or: [{ senderId: currentUserId }, { receiverId: currentUserId }],
    })
      .populate('senderId', 'firstName lastName profileImage role specialization')
      .populate('receiverId', 'firstName lastName profileImage role specialization')
      .sort({ createdAt: -1 });

    const chatPartners = new Map();

    messages.forEach((msg) => {
      // Determine who the partner is
      const partner = msg.senderId._id.toString() === currentUserId ? msg.receiverId : msg.senderId;
      const partnerId = partner._id.toString();

      if (!chatPartners.has(partnerId)) {
        chatPartners.set(partnerId, {
          user: partner,
          lastMessage: {
            text: msg.message,
            senderId: msg.senderId._id,
            createdAt: msg.createdAt,
            read: msg.read,
          },
        });
      }
    });

    const recentChats = Array.from(chatPartners.values());

    res.json({
      success: true,
      data: recentChats,
    });
  } catch (error) {
    next(error);
  }
};
