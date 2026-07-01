import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Loader from '../../components/ui/Loader';
import EmptyState from '../../components/ui/EmptyState';
import { FiCalendar, FiClock, FiCheck, FiX, FiRefreshCw, FiFilePlus, FiMessageSquare } from 'react-icons/fi';
import toast from 'react-hot-toast';

const DoctorAppointments = () => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  // Reschedule state
  const [rescheduleModal, setRescheduleModal] = useState(false);
  const [activeAppt, setActiveAppt] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({ date: '', time: '' });
  const [actionLoading, setActionLoading] = useState(false);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const res = await API.get('/appointments');
      setAppointments(res.data.data);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load appointments log');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleUpdateStatus = async (id, status) => {
    if (status === 'cancelled' && !window.confirm('Are you sure you want to cancel this appointment?')) return;
    
    setActionLoading(true);
    try {
      await API.put(`/appointments/${id}/status`, { status });
      toast.success(`Appointment status updated to ${status}`);
      fetchAppointments();
    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.message || 'Failed to update appointment';
      toast.error(msg);
    } finally {
      setActionLoading(false);
    }
  };

  const openRescheduleModal = (appt) => {
    setActiveAppt(appt);
    setRescheduleForm({
      date: new Date(appt.appointmentDate).toISOString().split('T')[0],
      time: appt.appointmentTime,
    });
    setRescheduleModal(true);
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!rescheduleForm.date || !rescheduleForm.time) {
      toast.error('Please specify date and time slot');
      return;
    }

    setActionLoading(true);
    try {
      await API.put(`/appointments/${activeAppt._id}/status`, {
        appointmentDate: rescheduleForm.date,
        appointmentTime: rescheduleForm.time,
      });
      toast.success('Appointment rescheduled successfully');
      setRescheduleModal(false);
      fetchAppointments();
    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.message || 'Failed to reschedule appointment';
      toast.error(msg);
    } finally {
      setActionLoading(false);
    }
  };

  const getProfileImage = (patient) => {
    if (patient && patient.profileImage) {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      return patient.profileImage.startsWith('http')
        ? patient.profileImage
        : `${backendUrl}${patient.profileImage}`;
    }
    return null;
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'bg-amber-950/40 text-amber-400 border-amber-800/40',
      confirmed: 'bg-cyan-950/40 text-cyan-400 border-cyan-800/40',
      completed: 'bg-emerald-950/40 text-emerald-400 border-emerald-800/40',
      cancelled: 'bg-rose-950/40 text-rose-400 border-rose-800/40',
    };
    return `text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border ${badges[status]}`;
  };

  const filteredAppts = appointments.filter((appt) => {
    if (filter === 'all') return true;
    return appt.status === filter;
  });

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-100">
          Patient Appointments
        </h1>
        <p className="text-sm text-slate-400">
          Manage clinical consult slots, confirm bookings, write prescriptions, and reschedule slots
        </p>
      </div>

      {/* Tabs Filter Row */}
      <div className="flex border-b border-slate-800 gap-6 overflow-x-auto pb-1 shrink-0">
        {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`pb-3 text-xs tracking-wider uppercase font-semibold border-b-2 transition whitespace-nowrap ${
              filter === tab
                ? 'border-cyan-400 text-cyan-400 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <Loader text="Loading schedules log..." />
      ) : filteredAppts.length === 0 ? (
        <EmptyState
          icon={FiCalendar}
          title="No appointments listed"
          description="Patients requesting online consultations will show up under this section."
        />
      ) : (
        <div className="space-y-6">
          {filteredAppts.map((appt) => (
            <Card key={appt._id} hoverable={false} className="border border-slate-800/60">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                
                {/* Patient Profile */}
                <div className="flex flex-col sm:flex-row gap-4 items-start">
                  {getProfileImage(appt.patientId) ? (
                    <img
                      src={getProfileImage(appt.patientId)}
                      alt="Patient"
                      className="w-14 h-14 rounded-xl object-cover ring-2 ring-cyan-500/10 shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-slate-800 text-cyan-400 flex items-center justify-center font-bold text-lg shrink-0">
                      PT
                    </div>
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="font-semibold text-slate-100 text-base">
                        {appt.patientId?.firstName} {appt.patientId?.lastName}
                      </h3>
                      <span className={getStatusBadge(appt.status)}>{appt.status}</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Email: {appt.patientId?.email} • Phone: {appt.patientId?.phone || 'N/A'}
                    </p>
                    
                    <div className="flex gap-4 items-center mt-3 text-slate-400 text-xs flex-wrap">
                      <span className="flex items-center gap-1.5">
                        <FiCalendar className="w-3.5 h-3.5 text-cyan-400" />
                        {new Date(appt.appointmentDate).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <FiClock className="w-3.5 h-3.5 text-cyan-400" />
                        {appt.appointmentTime}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Symptoms Box */}
                <div className="flex-1 lg:max-w-md bg-slate-900/40 p-4 rounded-xl border border-slate-800/60">
                  <p className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">Symptoms reported</p>
                  <p className="text-xs text-slate-300 italic mt-1 leading-relaxed">
                    "{appt.symptoms}"
                  </p>
                  {appt.notes && (
                    <p className="text-[10px] text-slate-400 mt-2">
                      <strong className="text-slate-500">Note:</strong> {appt.notes}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex sm:flex-row lg:flex-col gap-2 shrink-0 self-end lg:self-center w-full lg:w-auto">
                  <Button
                    variant="outline"
                    className="flex-1 py-2.5 text-xs animate-fade"
                    onClick={() => navigate(`/doctor/chat?patient=${appt.patientId?._id}`)}
                    icon={FiMessageSquare}
                  >
                    Chat
                  </Button>

                  {appt.status === 'pending' && (
                    <Button
                      variant="primary"
                      className="flex-1 py-2.5 text-xs"
                      onClick={() => handleUpdateStatus(appt._id, 'confirmed')}
                      icon={FiCheck}
                      disabled={actionLoading}
                    >
                      Confirm
                    </Button>
                  )}

                  {['pending', 'confirmed'].includes(appt.status) && (
                    <>
                      <Button
                        variant="secondary"
                        className="flex-1 py-2.5 text-xs"
                        onClick={() => openRescheduleModal(appt)}
                        icon={FiRefreshCw}
                      >
                        Reschedule
                      </Button>
                      <Button
                        variant="danger"
                        className="flex-1 py-2.5 text-xs text-white"
                        onClick={() => handleUpdateStatus(appt._id, 'cancelled')}
                        icon={FiX}
                        disabled={actionLoading}
                      >
                        Cancel
                      </Button>
                    </>
                  )}

                  {appt.status === 'confirmed' && (
                    <Button
                      variant="primary"
                      className="flex-1 py-2.5 text-xs bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-slate-950 shadow-emerald-500/10 border-none"
                      onClick={() => navigate(`/doctor/prescriptions?patient=${appt.patientId?._id}&appointment=${appt._id}`)}
                      icon={FiFilePlus}
                    >
                      Prescribe
                    </Button>
                  )}
                </div>

              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Reschedule Modal */}
      <Modal
        isOpen={rescheduleModal}
        onClose={() => setRescheduleModal(false)}
        title="Reschedule Appointment"
      >
        {activeAppt && (
          <form onSubmit={handleRescheduleSubmit} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Select New Date"
                name="date"
                type="date"
                value={rescheduleForm.date}
                onChange={(e) => setRescheduleForm({ ...rescheduleForm, date: e.target.value })}
                required
                min={new Date().toISOString().split('T')[0]}
              />
              <div className="flex flex-col gap-1.5">
                <label htmlFor="timeSelect" className="text-xs font-semibold tracking-wide text-slate-400">
                  Select Time Slot
                </label>
                <select
                  id="timeSelect"
                  name="time"
                  value={rescheduleForm.time}
                  onChange={(e) => setRescheduleForm({ ...rescheduleForm, time: e.target.value })}
                  required
                  className="w-full py-3 px-4 bg-slate-800/40 text-slate-100 border border-slate-700/60 rounded-xl outline-none focus:border-cyan-400 backdrop-blur-md focus:ring-2 focus:ring-cyan-400/20 text-sm"
                >
                  <option value="09:00 AM">09:00 AM</option>
                  <option value="10:00 AM">10:00 AM</option>
                  <option value="11:00 AM">11:00 AM</option>
                  <option value="02:00 PM">02:00 PM</option>
                  <option value="03:00 PM">03:00 PM</option>
                  <option value="04:00 PM">04:00 PM</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="secondary" onClick={() => setRescheduleModal(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={actionLoading}>
                Confirm Reschedule
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default DoctorAppointments;
