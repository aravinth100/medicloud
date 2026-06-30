import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Card, { CardHeader, CardTitle, CardBody } from '../../components/ui/Card';
import { FiClock, FiCalendar, FiCheck } from 'react-icons/fi';
import toast from 'react-hot-toast';
import API from '../../api/axios';

const DoctorSchedule = () => {
  const { user, updateProfile } = useAuth();
  
  const [workingDays, setWorkingDays] = useState(user?.availability?.workingDays || []);
  const [times, setTimes] = useState({
    startTime: user?.availability?.startTime || '09:00',
    endTime: user?.availability?.endTime || '17:00',
  });
  const [loading, setLoading] = useState(false);

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const toggleDay = (day) => {
    if (workingDays.includes(day)) {
      setWorkingDays(workingDays.filter((d) => d !== day));
    } else {
      setWorkingDays([...workingDays, day]);
    }
  };

  const handleTimeChange = (e) => {
    setTimes({ ...times, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (workingDays.length === 0) {
      toast.error('Please select at least one working day');
      return;
    }

    setLoading(true);
    try {
      const res = await API.put('/doctors/availability', {
        workingDays,
        startTime: times.startTime,
        endTime: times.endTime,
      });

      if (res.data.success) {
        toast.success('Consultation hours updated successfully!');
        
        // Dynamically update the Context state
        if (user) {
          user.availability = {
            ...user.availability,
            workingDays,
            startTime: times.startTime,
            endTime: times.endTime,
          };
        }
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to update consultation hours');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-100">
          Set Availability Schedule
        </h1>
        <p className="text-sm text-slate-400">
          Configure your active consulting days and work hours. Patients can only book you during these hours.
        </p>
      </div>

      <Card hoverable={false} className="border border-slate-800">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Days selector */}
          <div className="space-y-3">
            <label className="text-xs font-semibold tracking-wide text-slate-400 block">
              Working Days
            </label>
            <div className="flex flex-wrap gap-2.5">
              {daysOfWeek.map((day) => {
                const isActive = workingDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`py-2.5 px-4 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition ${
                      isActive
                        ? 'bg-cyan-500 border-cyan-500 text-slate-950 shadow-md shadow-cyan-500/10'
                        : 'bg-slate-800/40 border-slate-700/60 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {isActive && <FiCheck className="w-3.5 h-3.5" />}
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time Picker */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-3 border-t border-slate-800/80">
            <Input
              label="Shift Start Time"
              name="startTime"
              type="time"
              value={times.startTime}
              onChange={handleTimeChange}
              icon={FiClock}
              required
            />
            <Input
              label="Shift End Time"
              name="endTime"
              type="time"
              value={times.endTime}
              onChange={handleTimeChange}
              icon={FiClock}
              required
            />
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-850">
            <Button type="submit" loading={loading} icon={FiCheck}>
              Save Shift Hours
            </Button>
          </div>

        </form>
      </Card>
    </div>
  );
};

export default DoctorSchedule;
