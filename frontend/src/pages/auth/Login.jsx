import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';
import { FiMail, FiLock, FiAlertCircle } from 'react-icons/fi';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import toast from 'react-hot-toast';

const Login = () => {
  const { login, forgotPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);

  // Retrieve origin for redirecting back
  const from = location.state?.from?.pathname || '/';

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    const result = await login(formData.email, formData.password);
    setLoading(false);

    if (result.success) {
      toast.success(`Welcome back, ${result.user.firstName}!`);
      // Redirect based on role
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

  const handleForgotPassword = async () => {
    if (!formData.email) {
      setError('Please enter your email to recover your password');
      toast.error('Please enter your email first');
      return;
    }

    setForgotLoading(true);
    const result = await forgotPassword(formData.email);
    setForgotLoading(false);

    if (result.success) {
      toast.success('Simulation: Password reset token generated!');
      // Show simulated token in standard notification modal
      toast((t) => (
        <div className="text-left text-xs space-y-2">
          <p className="font-semibold text-red-600">Password Reset Helper</p>
          <p className="text-slate-300">Copy the token below to reset password:</p>
          <textarea
            readOnly
            value={result.data.resetToken}
            className="w-full p-2 bg-slate-800 border border-slate-700 text-[10px] rounded text-slate-400 font-mono resize-none focus:outline-none"
            rows={4}
          />
          <Link
            to={`/reset-password?token=${result.data.resetToken}`}
            onClick={() => toast.dismiss(t.id)}
            className="block text-center mt-2 px-3 py-1 bg-red-600 text-white font-semibold rounded hover:bg-red-700 transition"
          >
            Go to Reset Page
          </Link>
        </div>
      ), { duration: 15000 });
    } else {
      setError(result.message);
      toast.error(result.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-950 relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-500/5 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-red-500/3 rounded-full blur-3xl -z-10" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md glass-panel p-8 rounded-3xl shadow-2xl relative border border-slate-800/80"
      >
        <div className="flex flex-col items-center gap-2 mb-8 text-center">
          <img
            src="/M.jpg"
            alt="MediCloud Logo"
            className="w-16 h-16 rounded-3xl bg-white p-2 shadow-xl mb-2"
          />
          <h2 className="text-2xl font-bold tracking-tight text-slate-100">Welcome to MediCloud</h2>
          <p className="text-sm text-slate-400">Sign in to manage your medical services</p>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3.5 mb-5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-300 text-xs font-semibold">
            <FiAlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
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

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label htmlFor="password" className="text-xs font-semibold tracking-wide text-slate-400">
                Password
              </label>
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-xs text-red-600 hover:text-red-500 font-semibold focus:outline-none"
                disabled={forgotLoading}
              >
                Forgot Password?
              </button>
            </div>
            <Input
              name="password"
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              icon={FiLock}
              required
            />
          </div>

          <Button type="submit" className="w-full py-3.5 mt-2" loading={loading}>
            Sign In
          </Button>
        </form>

        <p className="mt-8 text-center text-xs text-slate-400">
          Don't have an account?{' '}
          <Link to="/register" className="text-red-600 hover:text-red-500 font-semibold transition">
            Create Account
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Login;