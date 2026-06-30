import React, { createContext, useState, useEffect, useContext } from 'react';
import { useAuth } from './AuthContext';
import { useNotifications } from './NotificationContext';
import API from '../api/axios';

const ChatContext = createContext(null);

export const ChatProvider = ({ children }) => {
  const { user } = useAuth();
  const { socket } = useNotifications();
  const [recentChats, setRecentChats] = useState([]);
  const [activePartner, setActivePartner] = useState(null);
  const [messages, setMessages] = useState([]);
  const [onlineStatuses, setOnlineStatuses] = useState({});

  // Fetch recent conversations
  const fetchRecentChats = async () => {
    try {
      const res = await API.get('/chat/recent');
      setRecentChats(res.data.data);
    } catch (error) {
      console.error('Error fetching recent chats', error);
    }
  };

  // Fetch conversation with specific partner
  const fetchConversation = async (partnerId) => {
    try {
      const res = await API.get(`/chat/conversation/${partnerId}`);
      setMessages(res.data.data);
    } catch (error) {
      console.error('Error fetching conversation', error);
    }
  };

  // Socket triggers for receiving messages & online statuses
  useEffect(() => {
    if (!socket || !user) return;

    // Listen to real-time chat messages
    const handleReceiveMessage = (msg) => {
      // If message is from the active conversation partner, append it to the chat
      if (
        activePartner &&
        (msg.senderId._id === activePartner._id || msg.receiverId._id === activePartner._id)
      ) {
        setMessages((prev) => [...prev, msg]);
      }
      
      // Update recent chats list dynamically
      fetchRecentChats();
    };

    const handleUserStatusChange = ({ userId, status }) => {
      setOnlineStatuses((prev) => ({
        ...prev,
        [userId]: status,
      }));
    };

    socket.on('receive_message', handleReceiveMessage);
    socket.on('user_status', handleUserStatusChange);

    // Initial check of online statuses of recent chat partners
    if (recentChats.length > 0) {
      const partnerIds = recentChats.map((c) => c.user._id);
      socket.emit('check_online', partnerIds);
    }

    const handleOnlineStatuses = (statuses) => {
      setOnlineStatuses((prev) => ({
        ...prev,
        ...statuses,
      }));
    };

    socket.on('online_statuses', handleOnlineStatuses);

    return () => {
      socket.off('receive_message', handleReceiveMessage);
      socket.off('user_status', handleUserStatusChange);
      socket.off('online_statuses', handleOnlineStatuses);
    };
  }, [socket, user, activePartner, recentChats]);

  // Join a dedicated room when active partner changes
  useEffect(() => {
    if (!socket || !user || !activePartner) return;

    // Generate room ID by sorting the two user IDs
    const roomId = [user._id, activePartner._id].sort().join('_');
    socket.emit('join_room', roomId);

    fetchConversation(activePartner._id);
  }, [activePartner, socket, user]);

  // Initial load
  useEffect(() => {
    if (user) {
      fetchRecentChats();
    } else {
      setRecentChats([]);
      setActivePartner(null);
      setMessages([]);
      setOnlineStatuses({});
    }
  }, [user]);

  // Send message action
  const sendMessage = async (receiverId, messageText) => {
    try {
      const res = await API.post('/chat', { receiverId, message: messageText });
      const newMsg = res.data.data;

      // Optimistically add to current message flow
      setMessages((prev) => [...prev, newMsg]);

      // Emit through socket to the room
      if (socket) {
        const roomId = [user._id, receiverId].sort().join('_');
        socket.emit('send_message', {
          roomId,
          senderId: user._id,
          receiverId,
          message: messageText,
          timestamp: new Date().toISOString(),
          // include populated details
          ...newMsg
        });
      }

      fetchRecentChats();
      return { success: true };
    } catch (error) {
      console.error('Failed to send message', error);
      return { success: false, message: error.response?.data?.message || 'Failed to send message' };
    }
  };

  return (
    <ChatContext.Provider
      value={{
        recentChats,
        activePartner,
        setActivePartner,
        messages,
        onlineStatuses,
        sendMessage,
        refreshRecentChats: fetchRecentChats,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => useContext(ChatContext);
