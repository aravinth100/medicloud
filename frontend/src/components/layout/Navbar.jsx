import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { FiBell, FiMenu, FiUser, FiLogOut } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfileDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const getInitials = () => {
    if (!user) return '?';
    return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
  };

  const getProfileImage = () => {
    if (user && user.profileImage) {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      return user.profileImage.startsWith('http')
        ? user.profileImage
        : `${backendUrl}${user.profileImage}`;
    }
    return null;
  };

  return (
    <header className="h-20 shrink-0 border-b border-slate-800/60 bg-slate-900/40 backdrop-blur-md flex items-center justify-between px-6 md:px-8 z-30 relative">
      {/* Mobile Menu trigger */}
      <button
        onClick={onMenuClick}
        className="md:hidden p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 rounded-xl transition-all"
      >
        <FiMenu className="w-6 h-6" />
      </button>

      {/* Brand title */}
      <div className="hidden md:flex items-center gap-3">
        <img
          src="/M.jpg"
          alt="MediCloud Logo"
          className="w-8 h-8 rounded-lg bg-white p-1 shadow-md shrink-0"
        />
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-cyan-400 to-cyan-200 bg-clip-text text-transparent">
            MediCloud
          </span>
          <span className="text-[9px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800/40">
            {user?.role} Portal
          </span>
        </div>
      </div>

      {/* User Actions */}
      <div className="flex items-center gap-4 ml-auto">
        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2.5 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 transition-all relative border border-slate-800/50"
          >
            <FiBell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-5 h-5 bg-cyan-500 text-slate-950 font-bold text-[10px] rounded-full flex items-center justify-center ring-4 ring-slate-900">
                {unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 mt-3 w-80 glass-panel border border-slate-700/60 rounded-2xl shadow-xl z-50 overflow-hidden"
              >
                <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/60">
                  <h4 className="font-semibold text-sm text-slate-200">Notifications</h4>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold transition"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-slate-800">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500">
                      No notifications yet.
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif._id}
                        onClick={() => markAsRead(notif._id)}
                        className={`p-4 transition cursor-pointer text-left ${
                          notif.read ? 'hover:bg-slate-800/30' : 'bg-cyan-500/5 hover:bg-cyan-500/10'
                        }`}
                      >
                        <div className="flex justify-between items-start mb-1">
                          <span className={`text-xs font-semibold ${notif.read ? 'text-slate-400' : 'text-cyan-400'}`}>
                            {notif.title}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            {new Date(notif.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {notif.message}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Profile Avatar */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setShowProfileDropdown(!showProfileDropdown)}
            className="flex items-center gap-3 p-1.5 pr-3 rounded-xl border border-slate-800 bg-slate-900/20 hover:bg-slate-800/40 transition-all text-left"
          >
            {getProfileImage() ? (
              <img
                src={getProfileImage()}
                alt="Avatar"
                className="w-8 h-8 rounded-lg object-cover ring-2 ring-cyan-500/20"
              />
            ) : (
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-cyan-600 text-slate-950 flex items-center justify-center font-bold text-xs">
                {getInitials()}
              </div>
            )}
            <div className="hidden sm:block">
              <p className="text-xs font-semibold text-slate-200">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-[10px] text-slate-400 capitalize">{user?.role}</p>
            </div>
          </button>

          <AnimatePresence>
            {showProfileDropdown && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 mt-3 w-48 glass-panel border border-slate-700/60 rounded-xl shadow-xl z-50 overflow-hidden"
              >
                <div className="p-3 border-b border-slate-800 text-xs text-slate-400">
                  Signed in as <br />
                  <strong className="text-slate-200">{user?.email}</strong>
                </div>

                <div className="p-1.5 space-y-1">
                  <button
                    onClick={() => {
                      setShowProfileDropdown(false);
                      window.location.href = user?.role === 'doctor' ? '/doctor/profile' : '/patient/profile';
                    }}
                    className="w-full text-left px-3 py-2 text-xs text-slate-300 hover:text-white hover:bg-slate-800/60 rounded-lg flex items-center gap-2 transition"
                  >
                    <FiUser className="w-4 h-4" />
                    Profile Settings
                  </button>

                  <button
                    onClick={logout}
                    className="w-full text-left px-3 py-2 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-lg flex items-center gap-2 transition"
                  >
                    <FiLogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
