import { Server } from 'socket.io';

const onlineUsers = new Map(); // userId -> socketId

export const setupSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    // Register user ID with socket ID
    socket.on('register', (userId) => {
      if (userId) {
        onlineUsers.set(userId.toString(), socket.id);
        console.log(`User registered: ${userId} -> Socket: ${socket.id}`);
        // Broadcast online status
        io.emit('user_status', { userId, status: 'online' });
      }
    });

    // Check if user is online
    socket.on('check_online', (userIds) => {
      const statuses = {};
      userIds.forEach(id => {
        statuses[id] = onlineUsers.has(id.toString()) ? 'online' : 'offline';
      });
      socket.emit('online_statuses', statuses);
    });

    // Chat room join
    socket.on('join_room', (roomId) => {
      socket.join(roomId);
      console.log(`Socket ${socket.id} joined room ${roomId}`);
    });

    // Send private message (fallback/redundancy in socket)
    socket.on('send_message', (data) => {
      const { roomId, senderId, receiverId, message, timestamp } = data;
      // Broadcast to room
      socket.to(roomId).emit('receive_message', data);
      
      // Also check if receiver is online and notify them if they are not in the room
      const receiverSocketId = onlineUsers.get(receiverId.toString());
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('new_message_notification', {
          senderId,
          message,
          timestamp,
        });
      }
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
      let disconnectedUserId = null;
      for (const [userId, socketId] of onlineUsers.entries()) {
        if (socketId === socket.id) {
          disconnectedUserId = userId;
          onlineUsers.delete(userId);
          break;
        }
      }
      if (disconnectedUserId) {
        io.emit('user_status', { userId: disconnectedUserId, status: 'offline' });
      }
    });
  });

  return io;
};

// Helper function to send notification to a specific user
export const sendSocketNotification = (io, userId, event, data) => {
  if (!io) return;
  const socketId = onlineUsers.get(userId.toString());
  if (socketId) {
    io.to(socketId).emit(event, data);
  }
};

export const getOnlineUsers = () => {
  return Array.from(onlineUsers.keys());
};
