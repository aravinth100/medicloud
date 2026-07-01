import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import API from '../../api/axios';
import Button from '../../components/ui/Button';
import Card, { CardHeader, CardTitle, CardBody } from '../../components/ui/Card';
import Loader from '../../components/ui/Loader';
import EmptyState from '../../components/ui/EmptyState';
import { FiCalendar, FiClock, FiUsers, FiActivity, FiArrowRight, FiCheckCircle } from 'react-icons/fi';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import toast from 'react-hot-toast';

const DoctorDashboard = () => {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [isAvailable, setIsAvailable] = useState(user?.availability?.isAvailable ?? true);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);

  useEffect(() => {
    const fetchDoctorData = async () => {
      try {
        setLoading(true);
        const [apptsRes, prescRes] = await Promise.all([
          API.get('/appointments'),
          API.get('/prescriptions'),
        ]);

        setAppointments(apptsRes.data.data);
        setPrescriptions(prescRes.data.data);
      } catch (error) {
        console.error('Error loading doctor data', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDoctorData();
  }, []);

  const handleAvailabilityToggle = async () => {
    setAvailabilityLoading(true);
    try {
      const nextStatus = !isAvailable;
      const res = await API.put('/doctors/availability', {
        isAvailable: nextStatus,
      });
      setIsAvailable(nextStatus);
      
      // Update global auth context user profile availability state dynamically
      if (user) {
        user.availability = {
          ...user.availability,
          isAvailable: nextStatus,
        };
      }
      
      toast.success(
        nextStatus
          ? 'You are now marked as AVAILABLE for patient bookings'
          : 'You are now marked as OFFLINE / UNAVAILABLE'
      );
    } catch (error) {
      console.error(error);
      toast.error('Failed to update availability status');
    } finally {
      setAvailabilityLoading(false);
    }
  };

  if (loading) {
    return <Loader text="Loading clinical analytics..." />;
  }

  // Derive counts
  const pendingAppointments = appointments.filter((a) => a.status === 'pending');
  const confirmedAppointments = appointments.filter((a) => a.status === 'confirmed');
  const completedAppointments = appointments.filter((a) => a.status === 'completed');

  // Unique patients
  const uniquePatientIds = new Set(appointments.map((a) => a.patientId?._id));
  const totalPatientsCount = uniquePatientIds.has(undefined) ? uniquePatientIds.size - 1 : uniquePatientIds.size;

  // Chart Data preparation (group appointments by date)
  const chartDataMap = {};
  appointments.forEach((appt) => {
    const dateStr = new Date(appt.appointmentDate).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
    chartDataMap[dateStr] = (chartDataMap[dateStr] || 0) + 1;
  });

  const analyticsChartData = Object.keys(chartDataMap)
    .map((date) => ({ date, Appointments: chartDataMap[date] }))
    .slice(-7); // take last 7 dates

  // Fallback chart data if empty
  const defaultChartData = [
    { date: 'Mon', Appointments: 2 },
    { date: 'Tue', Appointments: 4 },
    { date: 'Wed', Appointments: 3 },
    { date: 'Thu', Appointments: 6 },
    { date: 'Fri', Appointments: 5 },
    { date: 'Sat', Appointments: 2 },
    { date: 'Sun', Appointments: 1 },
  ];

  const chartData = analyticsChartData.length > 0 ? analyticsChartData : defaultChartData;

  const upcomingConsultations = appointments
    .filter((a) => ['pending', 'confirmed'].includes(a.status))
    .slice(0, 3); // pick next 3

  const getProfileImage = (patient) => {
    if (patient && patient.profileImage) {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      return patient.profileImage.startsWith('http')
        ? patient.profileImage
        : `${backendUrl}${patient.profileImage}`;
    }
    return null;
  };

  return (
    <div className="space-y-8">
      {/* Welcome & Availability Row */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/30 p-6 rounded-3xl border border-slate-800/80">
        <div className="flex items-center gap-4">
          <img
            src="/M.jpg"
            alt="MediCloud Logo"
            className="w-16 h-16 rounded-2xl bg-white p-2 shadow-lg shrink-0"
          />
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-100">
              Welcome, Dr. {user?.firstName} {user?.lastName}!
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Department: <strong className="text-cyan-400 font-semibold">{user?.specialization}</strong>
            </p>
          </div>
        </div>

        {/* Availability Toggle Switch */}
        <div className="flex items-center gap-3 bg-slate-950/40 p-3 rounded-2xl border border-slate-800">
          <span className="text-xs font-semibold text-slate-300">Consultation Status</span>
          <button
            onClick={handleAvailabilityToggle}
            disabled={availabilityLoading}
            className={`w-14 h-7 rounded-full p-1 transition-colors duration-300 focus:outline-none flex ${
              isAvailable ? 'bg-cyan-500 justify-end' : 'bg-slate-700 justify-start'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-slate-950 shadow-md transform transition" />
          </button>
          <span className={`text-xs font-bold ${isAvailable ? 'text-cyan-400' : 'text-slate-500'}`}>
            {isAvailable ? 'ONLINE' : 'OFFLINE'}
          </span>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card p-6 rounded-2xl flex items-center gap-5 border border-slate-800">
          <div className="p-4 rounded-xl bg-cyan-500/10 text-cyan-400">
            <FiUsers className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Patients</p>
            <p className="text-2xl font-bold text-slate-100">{totalPatientsCount}</p>
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl flex items-center gap-5 border border-slate-800">
          <div className="p-4 rounded-xl bg-amber-500/10 text-amber-400">
            <FiCalendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pending</p>
            <p className="text-2xl font-bold text-slate-100">{pendingAppointments.length}</p>
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl flex items-center gap-5 border border-slate-800">
          <div className="p-4 rounded-xl bg-emerald-500/10 text-emerald-400">
            <FiCheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Confirmed</p>
            <p className="text-2xl font-bold text-slate-100">{confirmedAppointments.length}</p>
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl flex items-center gap-5 border border-slate-800">
          <div className="p-4 rounded-xl bg-indigo-500/10 text-indigo-400">
            <FiActivity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Completed</p>
            <p className="text-2xl font-bold text-slate-100">{completedAppointments.length}</p>
          </div>
        </div>
      </div>

      {/* Main Row: Graph Analytics & Upcoming List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart Column */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-lg font-semibold tracking-wide text-slate-200">
            Appointment Activity Trends
          </h2>
          
          <div className="glass-panel p-6 rounded-3xl border border-slate-800/80 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(226,232,240,0.5)" />
                <XAxis dataKey="date" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(255, 255, 255, 0.95)',
                    border: '1px solid rgba(220, 38, 38, 0.2)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#1E293B',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="Appointments"
                  stroke="#DC2626"
                  strokeWidth={3}
                  dot={{ r: 4, stroke: '#DC2626', strokeWidth: 2, fill: '#FFFFFF' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Upcoming Consultations */}
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold tracking-wide text-slate-200">
              Upcoming Schedule
            </h2>
            <button
              onClick={() => navigate('/doctor/appointments')}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1.5"
            >
              Manage <FiArrowRight />
            </button>
          </div>

          <div className="space-y-4">
            {upcomingConsultations.length === 0 ? (
              <EmptyState
                icon={FiCalendar}
                title="No bookings scheduled"
                description="Enjoy your time offline. New patient appointments will appear here."
              />
            ) : (
              upcomingConsultations.map((appt) => (
                <div
                  key={appt._id}
                  onClick={() => navigate('/doctor/appointments')}
                  className="glass-card p-4 rounded-xl flex items-center justify-between gap-3 border border-slate-850 cursor-pointer"
                >
                  <div className="flex items-center gap-3 truncate">
                    {getProfileImage(appt.patientId) ? (
                      <img
                        src={getProfileImage(appt.patientId)}
                        alt="Patient"
                        className="w-10 h-10 rounded-lg object-cover ring-2 ring-slate-850 shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-slate-800 text-cyan-400 flex items-center justify-center font-bold text-sm shrink-0">
                        {appt.patientId?.firstName[0]}{appt.patientId?.lastName[0]}
                      </div>
                    )}
                    <div className="truncate">
                      <h4 className="text-xs font-semibold text-slate-200 truncate">
                        {appt.patientId?.firstName} {appt.patientId?.lastName}
                      </h4>
                      <p className="text-[10px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <FiClock className="text-cyan-400" /> {appt.appointmentTime}
                      </p>
                    </div>
                  </div>

                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-cyan-950/40 text-cyan-400 border border-cyan-800/30 shrink-0">
                    {appt.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;