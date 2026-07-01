import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';
import API from '../../api/axios';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { FiSend, FiMessageSquare, FiInfo, FiActivity } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Chat = () => {
  const { user } = useAuth();
  const {
    recentChats,
    activePartner,
    setActivePartner,
    messages,
    onlineStatuses,
    sendMessage,
  } = useChat();

  const [searchParams] = useSearchParams();
  const queryDoctorId = searchParams.get('doctor');
  const queryPatientId = searchParams.get('patient');
  const queryUserId = queryDoctorId || queryPatientId;

  const [inputText, setInputText] = useState('');
  const [loadingUser, setLoadingUser] = useState(false);
  const messagesEndRef = useRef(null);

  // Automatically select partner from query parameters
  useEffect(() => {
    if (queryUserId) {
      // Check if user is already in recent list
      const existing = recentChats.find((c) => c.user._id === queryUserId);
      if (existing) {
        setActivePartner(existing.user);
      } else {
        // Fetch user info directly from API and select them
        const fetchTargetUser = async () => {
          setLoadingUser(true);
          try {
            const endpoint = user.role === 'doctor' ? `/doctors/${queryUserId}` : `/doctors/${queryUserId}`;
            
            // Wait, what if patient is querying another patient (not possible), but doctor query patient?
            // Let's use a general user profile endpoint or check role
            let targetRes;
            if (user.role === 'doctor') {
              // Doctor is fetching patient profile. Let's write user details lookup helper if needed.
              // For doctors, they can fetch patient details through their appointments. Or just fallback to getting profile
              // Let's call /users/profile or similar or a direct get details from appointment
              // Actually let's fetch doctor/patient details.
              // To handle this cleanly without a root profile get by ID, we can fetch all appointments, find matching patient
              const apptRes = await API.get('/appointments');
              const foundAppt = apptRes.data.data.find(a => a.patientId?._id === queryUserId);
              if (foundAppt && foundAppt.patientId) {
                setActivePartner(foundAppt.patientId);
              } else {
                // query doctor as fallback
                const docRes = await API.get(`/doctors/${queryUserId}`);
                setActivePartner(docRes.data.data);
              }
            } else {
              const docRes = await API.get(`/doctors/${queryUserId}`);
              setActivePartner(docRes.data.data);
            }
          } catch (error) {
            console.error(error);
            toast.error('Could not locate chat user details');
          } finally {
            setLoadingUser(false);
          }
        };

        fetchTargetUser();
      }
    }
  }, [queryUserId, recentChats, user]);

  // Scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || !activePartner) return;

    const textToSend = inputText.trim();
    setInputText(''); // optimistic input clear

    const result = await sendMessage(activePartner._id, textToSend);
    if (!result.success) {
      toast.error(result.message || 'Failed to deliver message');
      setInputText(textToSend); // restore on error
    }
  };

  const getProfileImage = (u) => {
    if (u && u.profileImage) {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      return u.profileImage.startsWith('http')
        ? u.profileImage
        : `${backendUrl}${u.profileImage}`;
    }
    return null;
  };

  const getInitials = (u) => {
    if (!u) return '?';
    return `${u.firstName[0]}${u.lastName[0]}`.toUpperCase();
  };

  const isOnline = (partnerId) => {
    return onlineStatuses[partnerId.toString()] === 'online';
  };

  return (
    <div className="glass-panel border border-slate-800 rounded-3xl overflow-hidden h-[calc(100vh-160px)] flex">
      {/* Left Pane: Contacts List */}
      <div className="w-80 border-r border-slate-800 flex flex-col shrink-0">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between shrink-0">
          <h2 className="font-bold text-slate-200 tracking-wide text-sm flex items-center gap-2">
            <FiMessageSquare className="text-cyan-400" />
            <span>Consultation Threads</span>
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-850 p-2 space-y-1">
          {recentChats.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              No active message threads. Choose a doctor or patient to start messaging.
            </div>
          ) : (
            recentChats.map((chat) => {
              const active = activePartner?._id === chat.user._id;
              const online = isOnline(chat.user._id);
              
              return (
                <div
                  key={chat.user._id}
                  onClick={() => setActivePartner(chat.user)}
                  className={`p-3.5 rounded-xl cursor-pointer transition flex items-center gap-3.5 border ${
                    active
                      ? 'bg-cyan-500/10 border-cyan-500/30'
                      : 'border-transparent hover:bg-slate-800/40'
                  }`}
                >
                  {/* Photo with status indicator */}
                  <div className="relative shrink-0">
                    {getProfileImage(chat.user) ? (
                      <img
                        src={getProfileImage(chat.user)}
                        alt="Partner"
                        className="w-10 h-10 rounded-lg object-cover ring-2 ring-slate-800"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-slate-800 text-cyan-400 flex items-center justify-center font-bold text-sm shrink-0">
                        {getInitials(chat.user)}
                      </div>
                    )}
                    <span
                      className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-slate-900 ${
                        online ? 'bg-emerald-400' : 'bg-slate-500'
                      }`}
                    />
                  </div>

                  <div className="flex-1 min-w-0 text-left">
                    <div className="flex justify-between items-center mb-0.5">
                      <h4 className="text-xs font-semibold text-slate-200 truncate">
                        {chat.user.role === 'doctor' ? 'Dr. ' : ''}
                        {chat.user.firstName} {chat.user.lastName}
                      </h4>
                    </div>
                    <p className="text-[10px] text-slate-400 truncate">
                      {chat.lastMessage?.text}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Pane: Message Transcript */}
      <div className="flex-1 flex flex-col min-w-0 bg-slate-900/10">
        {activePartner ? (
          <>
            {/* Header */}
            <div className="p-4 border-b border-slate-800 flex items-center justify-between shrink-0 bg-slate-900/40">
              <div className="flex items-center gap-3.5">
                <div className="relative">
                  {getProfileImage(activePartner) ? (
                    <img
                      src={getProfileImage(activePartner)}
                      alt="Avatar"
                      className="w-10 h-10 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-slate-800 text-cyan-400 flex items-center justify-center font-bold text-sm shrink-0">
                      {getInitials(activePartner)}
                    </div>
                  )}
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-slate-900 ${
                      isOnline(activePartner._id) ? 'bg-emerald-400' : 'bg-slate-500'
                    }`}
                  />
                </div>

                <div className="text-left">
                  <h3 className="text-sm font-semibold text-slate-200">
                    {activePartner.role === 'doctor' ? 'Dr. ' : ''}
                    {activePartner.firstName} {activePartner.lastName}
                  </h3>
                  <p className="text-[10px] text-slate-400 font-medium">
                    {activePartner.role === 'doctor' ? activePartner.specialization : 'MediCloud Patient'}
                  </p>
                </div>
              </div>
            </div>

            {/* Messages body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center text-slate-500 gap-2">
                  <FiMessageSquare className="w-8 h-8 text-slate-700 animate-pulse" />
                  <p className="text-xs">Send a text message to initiate this live consultation channel</p>
                </div>
              ) : (
                messages.map((msg) => {
                  const mine = msg.senderId._id === user._id || msg.senderId === user._id;
                  
                  return (
                    <div
                      key={msg._id}
                      className={`flex ${mine ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className="flex flex-col max-w-[70%]">
                        <div
                          className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                            mine
                              ? 'bg-gradient-to-r from-cyan-500 to-cyan-600 text-slate-950 rounded-tr-none font-medium text-left'
                              : 'bg-slate-800/80 border border-slate-700/60 text-slate-200 rounded-tl-none text-left'
                          }`}
                        >
                          <p>{msg.message}</p>
                        </div>
                        <span className={`text-[9px] text-slate-500 mt-1 ${mine ? 'text-right' : 'text-left'}`}>
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <form onSubmit={handleSend} className="p-4 border-t border-slate-800 shrink-0 bg-slate-900/30 flex gap-3">
              <input
                placeholder="Type your clinical question or feedback..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="flex-1 py-3 px-4 bg-slate-800/40 text-slate-100 placeholder-slate-500 text-sm border border-slate-700/60 rounded-xl outline-none focus:border-cyan-400 backdrop-blur-md focus:ring-2 focus:ring-cyan-400/20"
              />
              <Button type="submit" className="py-3 px-5" icon={FiSend} />
            </form>
          </>
        ) : (
          /* Empty Chat Preview */
          <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <div className="p-4 rounded-full bg-slate-800/40 text-cyan-400 mb-4 animate-pulse">
              <FiMessageSquare className="w-8 h-8" />
            </div>
            <h3 className="text-base font-semibold text-slate-200">No active thread selected</h3>
            <p className="mt-1 text-xs text-slate-500 max-w-xs leading-normal">
              Select a doctor or patient from the left column to review historical logs and write messages in real time.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Chat;
