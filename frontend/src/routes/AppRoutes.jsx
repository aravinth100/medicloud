import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { NotificationProvider } from '../context/NotificationContext';
import { ChatProvider } from '../context/ChatContext';

// Layout
import Layout from '../components/layout/Layout';
import ProtectedRoute from '../components/layout/ProtectedRoute';

// Pages - Auth
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import ResetPassword from '../pages/auth/ResetPassword';

// Pages - Patient
import PatientDashboard from '../pages/patient/PatientDashboard';
import BookAppointment from '../pages/patient/BookAppointment';
import PatientAppointments from '../pages/patient/PatientAppointments';
import PatientReports from '../pages/patient/PatientReports';
import PatientPrescriptions from '../pages/patient/PatientPrescriptions';
import PatientProfile from '../pages/patient/PatientProfile';

// Pages - Doctor
import DoctorDashboard from '../pages/doctor/DoctorDashboard';
import DoctorAppointments from '../pages/doctor/DoctorAppointments';
import DoctorPrescriptions from '../pages/doctor/DoctorPrescriptions';
import DoctorReports from '../pages/doctor/DoctorReports';
import DoctorSchedule from '../pages/doctor/DoctorSchedule';
import DoctorProfile from '../pages/doctor/DoctorProfile';

// Common
import Chat from '../pages/common/Chat';
import VideoConsultation from '../pages/common/VideoConsultation';

// Root route resolver
const RootRoute = () => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return user.role === 'doctor' ? <Navigate to="/doctor" replace /> : <Navigate to="/patient" replace />;
};

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <ChatProvider>
            <Routes>
              {/* Public Auth Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/reset-password" element={<ResetPassword />} />

              {/* Patient Private Portal Routes */}
              <Route
                path="/patient"
                element={
                  <ProtectedRoute allowedRoles={['patient']}>
                    <Layout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<PatientDashboard />} />
                <Route path="book" element={<BookAppointment />} />
                <Route path="appointments" element={<PatientAppointments />} />
                <Route path="reports" element={<PatientReports />} />
                <Route path="prescriptions" element={<PatientPrescriptions />} />
                <Route path="chat" element={<Chat />} />
                <Route path="video" element={<VideoConsultation />} />
                <Route path="profile" element={<PatientProfile />} />
              </Route>

              {/* Doctor Private Portal Routes */}
              <Route
                path="/doctor"
                element={
                  <ProtectedRoute allowedRoles={['doctor']}>
                    <Layout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<DoctorDashboard />} />
                <Route path="appointments" element={<DoctorAppointments />} />
                <Route path="prescriptions" element={<DoctorPrescriptions />} />
                <Route path="reports" element={<DoctorReports />} />
                <Route path="schedule" element={<DoctorSchedule />} />
                <Route path="chat" element={<Chat />} />
                <Route path="video" element={<VideoConsultation />} />
                <Route path="profile" element={<DoctorProfile />} />
              </Route>

              {/* Root fallback */}
              <Route path="/" element={<RootRoute />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </ChatProvider>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default AppRoutes;