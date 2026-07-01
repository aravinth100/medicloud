import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Card, { CardTitle, CardBody } from '../../components/ui/Card';
import Modal from '../../components/ui/Modal';
import Loader from '../../components/ui/Loader';
import EmptyState from '../../components/ui/EmptyState';
import { FiSearch, FiCalendar, FiClock, FiDollarSign, FiAward, FiBookOpen, FiMessageSquare } from 'react-icons/fi';
import toast from 'react-hot-toast';

const BookAppointment = () => {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('');

  // Booking Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeDoctor, setActiveDoctor] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    appointmentDate: '',
    appointmentTime: '',
    symptoms: '',
    notes: '',
  });

  const specialities = [
    'General Medicine',
    'Cardiology',
    'Dermatology',
    'Pediatrics',
    'Orthopedics',
    'Neurology',
    'Gynecology',
    'Psychiatry',
  ];

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const res = await API.get(`/doctors?search=${searchTerm}&specialization=${selectedSpecialty}`);
      setDoctors(res.data.data);
    } catch (error) {
      console.error('Error fetching doctors list', error);
      toast.error('Failed to load doctors list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, [selectedSpecialty]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchDoctors();
  };

  const openBookingModal = (doctor) => {
    setActiveDoctor(doctor);
    setBookingForm({
      appointmentDate: '',
      appointmentTime: '',
      symptoms: '',
      notes: '',
    });
    setIsModalOpen(true);
  };

  const handleBookingChange = (e) => {
    setBookingForm({ ...bookingForm, [e.target.name]: e.target.value });
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!bookingForm.appointmentDate || !bookingForm.appointmentTime || !bookingForm.symptoms) {
      toast.error('Please fill in all mandatory fields');
      return;
    }

    setBookingLoading(true);
    try {
      const res = await API.post('/appointments', {
        doctorId: activeDoctor._id,
        appointmentDate: bookingForm.appointmentDate,
        appointmentTime: bookingForm.appointmentTime,
        symptoms: bookingForm.symptoms,
        notes: bookingForm.notes,
      });

      if (res.data.success) {
        toast.success(`Appointment requested with Dr. ${activeDoctor.firstName}!`);
        setIsModalOpen(false);
        navigate('/patient/appointments');
      }
    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.message || 'Failed to request appointment';
      toast.error(msg);
    } finally {
      setBookingLoading(false);
    }
  };

  const getProfileImage = (doc) => {
    if (doc && doc.profileImage) {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      return doc.profileImage.startsWith('http')
        ? doc.profileImage
        : `${backendUrl}${doc.profileImage}`;
    }
    return null;
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-100">
          Book a Medical Consultation
        </h1>
        <p className="text-sm text-slate-400">
          Search, filter specialties, and find available appointments with our certified medical professionals
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel p-6 rounded-3xl flex flex-col md:flex-row gap-4 justify-between items-center">
        <form onSubmit={handleSearchSubmit} className="flex gap-3 w-full md:max-w-md">
          <Input
            placeholder="Search doctors by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            icon={FiSearch}
          />
          <Button type="submit">Search</Button>
        </form>

        <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0 shrink-0">
          <button
            onClick={() => setSelectedSpecialty('')}
            className={`px-4 py-2 text-xs font-semibold rounded-full border transition whitespace-nowrap ${
              selectedSpecialty === ''
                ? 'bg-cyan-500 border-cyan-500 text-slate-950'
                : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            All Specialties
          </button>
          {specialities.map((spec) => (
            <button
              key={spec}
              onClick={() => setSelectedSpecialty(spec)}
              className={`px-4 py-2 text-xs font-semibold rounded-full border transition whitespace-nowrap ${
                selectedSpecialty === spec
                  ? 'bg-cyan-500 border-cyan-500 text-slate-950'
                  : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              {spec}
            </button>
          ))}
        </div>
      </div>

      {/* Doctor Cards */}
      {loading ? (
        <Loader text="Searching doctors list..." />
      ) : doctors.length === 0 ? (
        <EmptyState
          icon={FiSearch}
          title="No doctors matching search criteria"
          description="Try modifying search keywords or removing selected filters to see all available listings."
          actionText="Clear Filters"
          onAction={() => {
            setSearchTerm('');
            setSelectedSpecialty('');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {doctors.map((doc) => (
            <Card key={doc._id} hoverable={false} className="border border-slate-800/80 flex flex-col justify-between">
              <div>
                {/* Doctor Bio and Info */}
                <div className="flex gap-4 items-start pb-4 border-b border-slate-800/60">
                  {getProfileImage(doc) ? (
                    <img
                      src={getProfileImage(doc)}
                      alt="Avatar"
                      className="w-16 h-16 rounded-2xl object-cover ring-2 ring-cyan-500/15"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-slate-800 text-cyan-400 flex items-center justify-center font-bold text-xl">
                      {doc.firstName[0]}{doc.lastName[0]}
                    </div>
                  )}
                  <div>
                    <h3 className="font-semibold text-slate-100 text-base">
                      Dr. {doc.firstName} {doc.lastName}
                    </h3>
                    <p className="text-xs text-cyan-400 font-medium">{doc.specialization}</p>
                    <div className="flex gap-3 items-center mt-2 text-slate-400 text-xs">
                      <span className="flex items-center gap-1">
                        <FiAward className="w-3.5 h-3.5" />
                        {doc.experience} Years Exp
                      </span>
                      <span className="flex items-center gap-1">
                        <FiDollarSign className="w-3.5 h-3.5" />
                        ₹{doc.consultationFee}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="py-4">
                  <p className="text-xs text-slate-400 line-clamp-3">
                    {doc.bio || 'Experienced consultant offering complete diagnostic checkups, virtual advice, and custom medical prescriptions.'}
                  </p>
                </div>

                {/* Schedule preview */}
                <div className="bg-slate-900/30 border border-slate-800/50 p-3.5 rounded-xl text-xs space-y-1.5 mb-5">
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-medium">Availability</span>
                    <span className="text-emerald-400 font-bold">Online Now</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Timings</span>
                    <span className="text-slate-300">
                      {doc.availability?.startTime} - {doc.availability?.endTime}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1 py-2.5 text-xs"
                  onClick={() => {
                    // Start conversation by navigating to Chat page and choosing Doctor
                    navigate(`/patient/chat?doctor=${doc._id}`);
                  }}
                  icon={FiMessageSquare}
                >
                  Chat
                </Button>
                <Button
                  variant="primary"
                  className="flex-1 py-2.5 text-xs"
                  onClick={() => openBookingModal(doc)}
                  icon={FiCalendar}
                >
                  Book Slot
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Appointment Booking Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={activeDoctor ? `Schedule with Dr. ${activeDoctor.firstName} ${activeDoctor.lastName}` : ''}
      >
        <form onSubmit={handleBookingSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Select Appointment Date"
              name="appointmentDate"
              type="date"
              value={bookingForm.appointmentDate}
              onChange={handleBookingChange}
              required
              min={new Date().toISOString().split('T')[0]} // limit to today onwards
            />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="appointmentTime" className="text-xs font-semibold tracking-wide text-slate-400">
                Preferred Time Slot
              </label>
              <select
                id="appointmentTime"
                name="appointmentTime"
                value={bookingForm.appointmentTime}
                onChange={handleBookingChange}
                required
                className="w-full py-3 px-4 bg-slate-800/40 text-slate-100 border border-slate-700/60 rounded-xl outline-none focus:border-cyan-400 backdrop-blur-md focus:ring-2 focus:ring-cyan-400/20 text-sm"
              >
                <option value="" disabled>Select a Slot</option>
                <option value="09:00 AM">09:00 AM</option>
                <option value="10:00 AM">10:00 AM</option>
                <option value="11:00 AM">11:00 AM</option>
                <option value="02:00 PM">02:00 PM</option>
                <option value="03:00 PM">03:00 PM</option>
                <option value="04:00 PM">04:00 PM</option>
              </select>
            </div>
          </div>

          <Input
            label="Provide Main Symptoms"
            name="symptoms"
            placeholder="Headache, running nose, fever since last evening..."
            value={bookingForm.symptoms}
            onChange={handleBookingChange}
            icon={FiBookOpen}
            required
          />

          <div className="flex flex-col gap-1.5">
            <label htmlFor="notes" className="text-xs font-semibold tracking-wide text-slate-400">
              Additional Notes for Doctor (Optional)
            </label>
            <textarea
              id="notes"
              name="notes"
              placeholder="e.g. Current medications, pre-existing conditions..."
              value={bookingForm.notes}
              onChange={handleBookingChange}
              className="w-full py-3 px-4 bg-slate-800/40 text-slate-100 placeholder-slate-500 border border-slate-700/60 rounded-xl outline-none focus:border-cyan-400 backdrop-blur-md focus:ring-2 focus:ring-cyan-400/20 text-sm h-24 resize-none"
            />
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={bookingLoading}>
              Confirm Booking
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default BookAppointment;
