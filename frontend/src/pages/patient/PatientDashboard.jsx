import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import API from '../../api/axios';
import Card, { CardHeader, CardTitle, CardBody } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Loader from '../../components/ui/Loader';
import EmptyState from '../../components/ui/EmptyState';
import { FiCalendar, FiClock, FiFileText, FiActivity, FiUser, FiArrowRight } from 'react-icons/fi';
import { motion } from 'framer-motion';

const PatientDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [reports, setReports] = useState([]);
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [apptsRes, prescRes, reportsRes, docsRes] = await Promise.all([
          API.get('/appointments'),
          API.get('/prescriptions'),
          API.get('/reports'),
          API.get('/doctors?specialization='),
        ]);

        setAppointments(apptsRes.data.data);
        setPrescriptions(prescRes.data.data);
        setReports(reportsRes.data.data);
        setDoctors(docsRes.data.data.slice(0, 3)); // pick top 3 doctors
      } catch (error) {
        console.error('Error fetching dashboard data', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <Loader text="Loading patient dashboard metrics..." />;
  }

  // Derived metrics
  const upcomingAppts = appointments.filter((a) => ['pending', 'confirmed'].includes(a.status));
  const nextAppt = upcomingAppts[0];

  const getProfileImage = (item) => {
    if (item && item.profileImage) {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      return item.profileImage.startsWith('http')
        ? item.profileImage
        : `${backendUrl}${item.profileImage}`;
    }
    return null;
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8"
    >
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/20 border border-slate-800/60 p-6 rounded-3xl">
        <div className="flex items-center gap-4">
          <img
            src="/M.jpg"
            alt="MediCloud Logo"
            className="w-16 h-16 rounded-2xl bg-white p-2 shadow-lg shrink-0"
          />
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-100">
              Welcome back, {user?.firstName}!
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Here's a summary of your health records and consultations
            </p>
          </div>
        </div>
        <Button onClick={() => navigate('/patient/book')} icon={FiCalendar}>
          Book Appointment
        </Button>
      </div>

      {/* Metrics Row */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card p-6 rounded-2xl flex items-center gap-5 border border-slate-800">
          <div className="p-4 rounded-xl bg-cyan-500/10 text-cyan-400">
            <FiCalendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Bookings</p>
            <p className="text-2xl font-bold text-slate-100">{appointments.length}</p>
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl flex items-center gap-5 border border-slate-800">
          <div className="p-4 rounded-xl bg-amber-500/10 text-amber-400">
            <FiClock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Upcoming</p>
            <p className="text-2xl font-bold text-slate-100">{upcomingAppts.length}</p>
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl flex items-center gap-5 border border-slate-800">
          <div className="p-4 rounded-xl bg-emerald-500/10 text-emerald-400">
            <FiActivity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Prescriptions</p>
            <p className="text-2xl font-bold text-slate-100">{prescriptions.length}</p>
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl flex items-center gap-5 border border-slate-800">
          <div className="p-4 rounded-xl bg-indigo-500/10 text-indigo-400">
            <FiFileText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Reports</p>
            <p className="text-2xl font-bold text-slate-100">{reports.length}</p>
          </div>
        </div>
      </motion.div>

      {/* Main Grid: Left Next Appointment, Right Top Doctors */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Next Appointment */}
        <motion.div variants={itemVariants} className="lg:col-span-2 space-y-6">
          <h2 className="text-lg font-semibold tracking-wide text-slate-200">
            Next Scheduled Appointment
          </h2>
          
          {nextAppt ? (
            <Card className="border border-cyan-500/10 shadow-lg relative overflow-hidden">
              <div className="absolute right-0 top-0 w-24 h-24 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none" />
              
              <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center justify-between pb-5 border-b border-slate-800/80">
                <div className="flex gap-4 items-center">
                  {getProfileImage(nextAppt.doctorId) ? (
                    <img
                      src={getProfileImage(nextAppt.doctorId)}
                      alt="Doctor"
                      className="w-14 h-14 rounded-xl object-cover ring-2 ring-cyan-500/20"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-slate-800 text-cyan-400 flex items-center justify-center font-bold text-lg">
                      DR
                    </div>
                  )}
                  <div>
                    <h3 className="font-semibold text-slate-100">
                      Dr. {nextAppt.doctorId?.firstName} {nextAppt.doctorId?.lastName}
                    </h3>
                    <p className="text-xs text-cyan-400 font-medium">
                      {nextAppt.doctorId?.specialization}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col text-left sm:text-right shrink-0">
                  <span className="text-sm font-semibold text-slate-200 flex items-center gap-1.5 sm:justify-end">
                    <FiCalendar className="w-4 h-4 text-cyan-400" />
                    {new Date(nextAppt.appointmentDate).toLocaleDateString()}
                  </span>
                  <span className="text-xs text-slate-400 mt-1 flex items-center gap-1.5 sm:justify-end">
                    <FiClock className="w-4 h-4 text-cyan-400" />
                    {nextAppt.appointmentTime}
                  </span>
                </div>
              </div>

              <div className="pt-5 flex flex-col sm:flex-row gap-5 items-start sm:items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Symptoms reported</p>
                  <p className="text-sm text-slate-300 mt-1 italic">"{nextAppt.symptoms}"</p>
                </div>
                <div className="flex gap-2 w-full sm:w-auto mt-2 sm:mt-0 shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate('/patient/chat')}
                  >
                    Chat
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => navigate('/patient/appointments')}
                  >
                    Details
                  </Button>
                </div>
              </div>
            </Card>
          ) : (
            <EmptyState
              icon={FiCalendar}
              title="No upcoming appointments"
              description="Keep your health in check. Schedule an online consultation with one of our specialized doctors."
              actionText="Book Appointment Now"
              onAction={() => navigate('/patient/book')}
            />
          )}
        </motion.div>

        {/* Top Doctors */}
        <motion.div variants={itemVariants} className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold tracking-wide text-slate-200">
              Top Specialist Doctors
            </h2>
            <button
              onClick={() => navigate('/patient/book')}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1.5"
            >
              See all <FiArrowRight />
            </button>
          </div>

          <div className="space-y-4">
            {doctors.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">No doctors registered yet.</p>
            ) : (
              doctors.map((doc) => (
                <div
                  key={doc._id}
                  onClick={() => navigate('/patient/book')}
                  className="glass-card p-4 rounded-xl flex items-center justify-between gap-4 cursor-pointer hover:border-cyan-500/20"
                >
                  <div className="flex items-center gap-3.5">
                    {getProfileImage(doc) ? (
                      <img
                        src={getProfileImage(doc)}
                        alt="Avatar"
                        className="w-10 h-10 rounded-lg object-cover ring-2 ring-slate-800"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-slate-800 text-cyan-400 flex items-center justify-center font-bold text-sm shrink-0">
                        {doc.firstName[0]}{doc.lastName[0]}
                      </div>
                    )}
                    <div>
                      <h4 className="text-sm font-semibold text-slate-200">
                        Dr. {doc.firstName} {doc.lastName}
                      </h4>
                      <p className="text-xs text-slate-400">{doc.specialization}</p>
                    </div>
                  </div>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-950/40 text-emerald-400 border border-emerald-800/30">
                    Online
                  </span>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>

      {/* Reports and Prescriptions Quick Previews */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Reports */}
        <motion.div variants={itemVariants} className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold tracking-wide text-slate-200">
              Recent Lab Reports
            </h2>
            <button
              onClick={() => navigate('/patient/reports')}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1.5"
            >
              All reports <FiArrowRight />
            </button>
          </div>

          <div className="space-y-4">
            {reports.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">No reports uploaded yet.</p>
            ) : (
              reports.slice(0, 2).map((rep) => (
                <div
                  key={rep._id}
                  onClick={() => navigate('/patient/reports')}
                  className="glass-card p-4 rounded-xl flex items-center justify-between gap-4 border border-slate-800"
                >
                  <div className="flex items-center gap-3">
                    <FiFileText className="w-5 h-5 text-cyan-400" />
                    <div>
                      <h4 className="text-sm font-semibold text-slate-200">{rep.title}</h4>
                      <p className="text-xs text-slate-400">{rep.category} • {new Date(rep.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <span className="text-xs text-cyan-400 font-semibold uppercase hover:underline cursor-pointer">
                    View
                  </span>
                </div>
              ))
            )}
          </div>
        </motion.div>

        {/* Prescriptions */}
        <motion.div variants={itemVariants} className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold tracking-wide text-slate-200">
              Recent Prescriptions
            </h2>
            <button
              onClick={() => navigate('/patient/prescriptions')}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1.5"
            >
              All prescriptions <FiArrowRight />
            </button>
          </div>

          <div className="space-y-4">
            {prescriptions.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">No prescriptions found.</p>
            ) : (
              prescriptions.slice(0, 2).map((pres) => (
                <div
                  key={pres._id}
                  onClick={() => navigate(`/patient/prescriptions`)}
                  className="glass-card p-4 rounded-xl flex items-center justify-between gap-4 border border-slate-800"
                >
                  <div className="flex items-center gap-3">
                    <FiActivity className="w-5 h-5 text-emerald-400" />
                    <div>
                      <h4 className="text-sm font-semibold text-slate-200">
                        Prescription by Dr. {pres.doctorId?.firstName} {pres.doctorId?.lastName}
                      </h4>
                      <p className="text-xs text-slate-400">
                        {pres.medicines.length} Medicines • {new Date(pres.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-cyan-400 font-semibold uppercase hover:underline cursor-pointer">
                    Open
                  </span>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default PatientDashboard;