import Notification from '../models/Notification.js';
import { sendSocketNotification } from '../config/socket.js';

export const sendNotification = async (io, { userId, title, message }) => {
  try {
    const notification = await Notification.create({
      userId,
      title,
      message,
    });

    // Send real-time socket notification if io instance is provided
    if (io) {
      sendSocketNotification(io, userId, 'new_notification', {
        _id: notification._id,
        title: notification.title,
        message: notification.message,
        read: notification.read,
        createdAt: notification.createdAt,
      });
    }

    return notification;
  } catch (error) {
    console.error(`Error sending notification: ${error.message}`);
  }
};
