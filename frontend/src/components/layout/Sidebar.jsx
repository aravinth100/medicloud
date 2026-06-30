import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  FiGrid,
  FiCalendar,
  FiFileText,
  FiFilePlus,
  FiMessageSquare,
  FiVideo,
  FiUser,
  FiSearch,
  FiClock,
  FiLogOut
} from 'react-icons/fi';
import { IoClose } from 'react-icons/io5';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();

  const patientLinks = [
    { name: 'Dashboard', path: '/patient', icon: FiGrid, end: true },
    { name: 'Book Appointment', path: '/patient/book', icon: FiSearch },
    { name: 'My Bookings', path: '/patient/appointments', icon: FiCalendar },
    { name: 'Medical Reports', path: '/patient/reports', icon: FiFileText },
    { name: 'Prescriptions', path: '/patient/prescriptions', icon: FiClock },
    { name: 'Live Chat', path: '/patient/chat', icon: FiMessageSquare },
    { name: 'TeleConsult', path: '/patient/video', icon: FiVideo },
    { name: 'Profile Settings', path: '/patient/profile', icon: FiUser },
  ];

  const doctorLinks = [
    { name: 'Analytics', path: '/doctor', icon: FiGrid, end: true },
    { name: 'Appointments', path: '/doctor/appointments', icon: FiCalendar },
    { name: 'Create Prescription', path: '/doctor/prescriptions', icon: FiFilePlus },
    { name: 'Patient Reports', path: '/doctor/reports', icon: FiFileText },
    { name: 'Set Availability', path: '/doctor/schedule', icon: FiClock },
    { name: 'Live Chat', path: '/doctor/chat', icon: FiMessageSquare },
    { name: 'TeleConsult', path: '/doctor/video', icon: FiVideo },
    { name: 'Profile Settings', path: '/doctor/profile', icon: FiUser },
  ];

  const links = user?.role === 'doctor' ? doctorLinks : patientLinks;

  const activeStyle = 'flex items-center gap-3.5 px-4 py-3 rounded-xl bg-cyan-500/10 border-l-4 border-cyan-400 text-cyan-400 font-semibold transition-all duration-300';
  const inactiveStyle = 'flex items-center gap-3.5 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border-l-4 border-transparent transition-all duration-300';

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-sm md:hidden"
        />
      )}

      {/* Main Sidebar Wrapper */}
      <aside
        className={`fixed md:sticky top-0 left-0 h-screen w-64 shrink-0 bg-slate-900 border-r border-slate-800/60 z-50 flex flex-col justify-between p-6 transition-transform duration-300 md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col gap-8 flex-1">
          {/* Logo & Close button */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src="/M.jpg"
                alt="MediCloud Logo"
                className="w-12 h-12 rounded-2xl bg-white p-2 shadow-lg shrink-0"
              />
              <div className="flex flex-col text-left">
                <span className="text-base font-bold tracking-tight bg-gradient-to-r from-cyan-400 to-cyan-200 bg-clip-text text-transparent">
                  MediCloud
                </span>
                <span className="text-[9px] text-slate-400 tracking-wide font-medium">
                  Smart Healthcare Platform
                </span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="md:hidden p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg"
            >
              <IoClose className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1.5 overflow-y-auto pr-1">
            {links.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                end={link.end}
                onClick={() => {
                  if (window.innerWidth < 768) onClose();
                }}
                className={({ isActive }) => (isActive ? activeStyle : inactiveStyle)}
              >
                <link.icon className="w-5 h-5" />
                <span className="text-sm tracking-wide">{link.name}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Footer Logout */}
        <div className="border-t border-slate-800/60 pt-4 shrink-0">
          <button
            onClick={() => {
              onClose();
              logout();
            }}
            className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-all font-semibold text-sm"
          >
            <FiLogOut className="w-5 h-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
