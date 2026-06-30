import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/ui/Button';
import { FiVideo, FiVideoOff, FiMic, FiMicOff, FiPhoneOff, FiMessageSquare, FiSend, FiClock, FiMaximize2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

const VideoConsultation = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Consultation states
  const [videoActive, setVideoActive] = useState(true);
  const [audioActive, setAudioActive] = useState(true);
  const [timer, setTimer] = useState(0); // in seconds
  const [chatOpen, setChatOpen] = useState(true);
  
  // Side chat states
  const [messages, setMessages] = useState([
    { sender: 'System', text: 'Secure encrypted video consultation session initiated.', time: '00:00' },
  ]);
  const [inputText, setInputText] = useState('');

  // Clock Timer effect
  useEffect(() => {
    const interval = setInterval(() => {
      setTimer((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  const handleEndConsultation = () => {
    if (window.confirm('Are you sure you want to end this teleconsultation?')) {
      toast.success('Consultation session ended successfully');
      navigate(user?.role === 'doctor' ? '/doctor' : '/patient');
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newMsg = {
      sender: `${user.firstName} ${user.lastName}`,
      text: inputText.trim(),
      time: formatTime(timer),
    };

    setMessages([...messages, newMsg]);
    setInputText('');

    // Trigger mock auto-reply after 2 seconds
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          sender: user.role === 'doctor' ? 'Patient' : 'Doctor',
          text: 'I can hear you clearly. Let me check the clinical prescription notes you shared.',
          time: formatTime(timer + 2),
        },
      ]);
    }, 2000);
  };

  return (
    <div className="glass-panel border border-slate-800 rounded-3xl overflow-hidden h-[calc(100vh-160px)] flex flex-col md:flex-row relative">
      
      {/* Video Screens Area */}
      <div className="flex-1 bg-slate-950 flex flex-col relative overflow-hidden">
        
        {/* Top Status Header */}
        <div className="absolute top-4 left-4 right-4 z-20 flex justify-between items-center pointer-events-none">
          <div className="bg-slate-900/90 backdrop-blur border border-slate-850 px-4 py-2 rounded-xl flex items-center gap-2 text-xs font-semibold text-slate-100 pointer-events-auto">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
            <span className="text-cyan-400 font-bold uppercase tracking-wider">Live Call</span>
            <span className="text-slate-500">|</span>
            <span className="flex items-center gap-1.5">
              <FiClock className="text-slate-400" />
              {formatTime(timer)}
            </span>
          </div>

          <button className="p-2.5 rounded-xl bg-slate-900/90 backdrop-blur border border-slate-850 text-slate-400 hover:text-slate-100 transition pointer-events-auto">
            <FiMaximize2 className="w-4 h-4" />
          </button>
        </div>

        {/* Video Streams Container */}
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 p-6 pt-16">
          
          {/* Main box: Doctor/Counterparty view */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800/80 overflow-hidden relative flex items-center justify-center">
            {videoActive ? (
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent flex items-end p-4">
                <p className="text-xs font-semibold text-slate-100">
                  {user.role === 'doctor' ? 'Patient Feed (Remote)' : 'Dr. consultant Feed (Remote)'}
                </p>
              </div>
            ) : null}

            {/* Simulated feed visual placeholder */}
            <div className="text-center space-y-3 p-6">
              <div className="w-20 h-20 bg-cyan-500/10 rounded-full flex items-center justify-center text-cyan-400 text-3xl mx-auto border border-cyan-500/20">
                {user.role === 'doctor' ? 'PT' : 'DR'}
              </div>
              <p className="text-sm font-semibold text-slate-300">
                {user.role === 'doctor' ? 'Patient Connection' : 'Medical Professional'}
              </p>
              <p className="text-xs text-slate-500">Stable connection • HD feed</p>
            </div>
          </div>

          {/* Side box: Self View */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800/80 overflow-hidden relative flex items-center justify-center">
            {videoActive ? (
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent flex items-end p-4 z-10">
                <p className="text-xs font-semibold text-slate-100">My Feed (Local)</p>
              </div>
            ) : (
              <div className="absolute inset-0 z-10 bg-slate-950/90 flex items-center justify-center">
                <FiVideoOff className="w-10 h-10 text-rose-400" />
              </div>
            )}

            <div className="text-center space-y-3 p-6">
              <div className="w-16 h-16 bg-indigo-500/10 rounded-full flex items-center justify-center text-indigo-400 text-2xl mx-auto border border-indigo-500/20">
                ME
              </div>
              <p className="text-sm font-semibold text-slate-300">
                {user.firstName} {user.lastName} (You)
              </p>
              <p className="text-xs text-slate-500">Camera: Active • Audio: {audioActive ? 'On' : 'Muted'}</p>
            </div>
          </div>
        </div>

        {/* Video Call controls panel footer */}
        <div className="p-5 bg-slate-900/60 border-t border-slate-850 flex items-center justify-center gap-4 shrink-0">
          <button
            onClick={() => setVideoActive(!videoActive)}
            className={`p-4 rounded-full border transition-all ${
              videoActive
                ? 'bg-slate-850 border-slate-700 text-slate-300 hover:bg-slate-800'
                : 'bg-rose-500/20 border-rose-500/30 text-rose-400 hover:bg-rose-500/30'
            }`}
          >
            {videoActive ? <FiVideo className="w-5 h-5" /> : <FiVideoOff className="w-5 h-5" />}
          </button>

          <button
            onClick={() => setAudioActive(!audioActive)}
            className={`p-4 rounded-full border transition-all ${
              audioActive
                ? 'bg-slate-850 border-slate-700 text-slate-300 hover:bg-slate-800'
                : 'bg-rose-500/20 border-rose-500/30 text-rose-400 hover:bg-rose-500/30'
            }`}
          >
            {audioActive ? <FiMic className="w-5 h-5" /> : <FiMicOff className="w-5 h-5" />}
          </button>

          <button
            onClick={() => setChatOpen(!chatOpen)}
            className={`p-4 rounded-full border transition-all ${
              chatOpen
                ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20'
                : 'bg-slate-850 border-slate-700 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <FiMessageSquare className="w-5 h-5" />
          </button>

          <button
            onClick={handleEndConsultation}
            className="p-4 rounded-full bg-rose-500 border border-rose-600 text-slate-950 hover:bg-rose-400 shadow-lg shadow-rose-500/10 transition-all font-bold"
          >
            <FiPhoneOff className="w-5 h-5" />
          </button>
        </div>

      </div>

      {/* Right side chat panel */}
      {chatOpen && (
        <div className="w-80 border-l border-slate-800 flex flex-col shrink-0 bg-slate-900/20 relative">
          <div className="p-4 border-b border-slate-800 flex items-center justify-between shrink-0 bg-slate-900/40">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Consultation Chat</h3>
          </div>

          {/* Messaging content logs */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
            {messages.map((msg, idx) => (
              <div key={idx} className="p-3 bg-slate-800/40 border border-slate-850 rounded-xl space-y-1">
                <div className="flex justify-between items-center text-[10px] text-slate-400 font-semibold">
                  <span className="text-cyan-400">{msg.sender}</span>
                  <span>{msg.time}</span>
                </div>
                <p className="text-slate-300 leading-normal text-left">{msg.text}</p>
              </div>
            ))}
          </div>

          {/* Quick Chat bar */}
          <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-800 shrink-0 bg-slate-900/40 flex gap-2">
            <input
              placeholder="Send message..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 py-2 px-3 bg-slate-800/40 border border-slate-750 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400 text-xs"
            />
            <button
              type="submit"
              className="p-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-lg transition"
            >
              <FiSend className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

    </div>
  );
};

export default VideoConsultation;
