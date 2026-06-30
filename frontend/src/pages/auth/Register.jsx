import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';
import { FiUser, FiMail, FiLock, FiPhone, FiAward, FiDollarSign, FiAlertCircle } from 'react-icons/fi';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import toast from 'react-hot-toast';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'patient',
    phone: '',
    specialization: '',
    experience: '',
    consultationFee: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const setRole = (role) => {
    setFormData({ ...formData, role });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check basic validators
    if (
      !formData.firstName ||
      !formData.lastName ||
      !formData.email ||
      !formData.password ||
      !formData.confirmPassword ||
      !formData.phone
    ) {
      setError('Please fill in all basic fields');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.role === 'doctor') {
      if (!formData.specialization || !formData.experience || !formData.consultationFee) {
        setError('Please fill in all doctor specialization details');
        return;
      }
    }

    setLoading(true);

    const payload = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      password: formData.password,
      role: formData.role,
      phone: formData.phone,
    };

    if (formData.role === 'doctor') {
      payload.specialization = formData.specialization;
      payload.experience = Number(formData.experience);
      payload.consultationFee = Number(formData.consultationFee);
    }

    const result = await register(payload);
    setLoading(false);

    if (result.success) {
      toast.success(`Welcome to MediCloud, ${result.user.firstName}!`);
      if (result.user.role === 'doctor') {
        navigate('/doctor');
      } else {
        navigate('/patient');
      }
    } else {
      setError(result.message);
      toast.error(result.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-950 relative overflow-hidden">
      {/* Background circles */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-500/5 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-red-500/3 rounded-full blur-3xl -z-10" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-lg glass-panel p-8 rounded-3xl shadow-2xl relative border border-slate-800/80 my-8"
      >
        <div className="flex flex-col items-center gap-2 mb-6 text-center">
          <img
            src="/M.jpg"
            alt="MediCloud Logo"
            className="w-16 h-16 rounded-3xl bg-white p-2 shadow-xl mb-2"
          />
          <h2 className="text-2xl font-bold tracking-tight text-slate-100">Create Account</h2>
          <p className="text-sm text-slate-400">Join the MediCloud digital healthcare system</p>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3.5 mb-5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-300 text-xs font-semibold">
            <FiAlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Role selector buttons */}
          <div className="grid grid-cols-2 gap-3 p-1 bg-slate-800/40 border border-slate-700/50 rounded-2xl">
            <button
              type="button"
              onClick={() => setRole('patient')}
              className={`py-2.5 px-4 text-xs font-bold rounded-xl transition ${
                formData.role === 'patient'
                  ? 'bg-red-600 text-white shadow-md shadow-red-600/10'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Patient Portal
            </button>
            <button
              type="button"
              onClick={() => setRole('doctor')}
              className={`py-2.5 px-4 text-xs font-bold rounded-xl transition ${
                formData.role === 'doctor'
                  ? 'bg-red-600 text-white shadow-md shadow-red-600/10'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Doctor Portal
            </button>
          </div>

          {/* Name fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="First Name"
              name="firstName"
              placeholder="John"
              value={formData.firstName}
              onChange={handleChange}
              icon={FiUser}
              required
            />
            <Input
              label="Last Name"
              name="lastName"
              placeholder="Doe"
              value={formData.lastName}
              onChange={handleChange}
              icon={FiUser}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Email Address"
              name="email"
              type="email"
              placeholder="name@example.com"
              value={formData.email}
              onChange={handleChange}
              icon={FiMail}
              required
            />
            <Input
              label="Phone Number"
              name="phone"
              placeholder="+1234567890"
              value={formData.phone}
              onChange={handleChange}
              icon={FiPhone}
              required
            />
          </div>

          {/* Password fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Password"
              name="password"
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              icon={FiLock}
              required
            />
            <Input
              label="Confirm Password"
              name="confirmPassword"
              type="password"
              placeholder="••••••••"
              value={formData.confirmPassword}
              onChange={handleChange}
              icon={FiLock}
              required
            />
          </div>

          {/* Doctor specialized details */}
          {formData.role === 'doctor' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-4 pt-2 border-t border-slate-800/80"
            >
              <h3 className="text-xs font-bold uppercase tracking-wider text-red-600 mb-1">
                Doctor Professional Bio
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Specialization"
                  name="specialization"
                  placeholder="Cardiologist, General Physician, etc."
                  value={formData.specialization}
                  onChange={handleChange}
                  icon={FiAward}
                  required
                />
                <Input
                  label="Experience (in Years)"
                  name="experience"
                  type="number"
                  placeholder="5"
                  value={formData.experience}
                  onChange={handleChange}
                  icon={FiAward}
                  required
                />
              </div>

              <Input
                label="Consultation Fee (INR)"
                name="consultationFee"
                type="number"
                placeholder="500"
                value={formData.consultationFee}
                onChange={handleChange}
                icon={FiDollarSign}
                required
              />
            </motion.div>
          )}

          <Button type="submit" className="w-full py-3.5 mt-4" loading={loading}>
            Create Account
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="text-red-600 hover:text-red-500 font-semibold transition">
            Sign In
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Register;