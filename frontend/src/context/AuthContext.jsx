import React, { createContext, useState, useEffect, useContext } from 'react';
import API from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user from localStorage on start
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  // Login action
  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await API.post('/auth/login', { email, password });
      const { token, ...userData } = res.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      
      return { success: true, user: userData };
    } catch (error) {
      console.error(error);
      const errMsg = error.response?.data?.message || 'Login failed. Please check your credentials.';
      return { success: false, message: errMsg };
    } finally {
      setLoading(false);
    }
  };

  // Register action
  const register = async (userData) => {
    setLoading(true);
    try {
      const res = await API.post('/auth/register', userData);
      const { token, ...registeredUser } = res.data;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(registeredUser));
      setUser(registeredUser);

      return { success: true, user: registeredUser };
    } catch (error) {
      console.error(error);
      const errMsg = error.response?.data?.message || 'Registration failed. Try again.';
      return { success: false, message: errMsg };
    } finally {
      setLoading(false);
    }
  };

  // Forgot password
  const forgotPassword = async (email) => {
    try {
      const res = await API.post('/auth/forgot-password', { email });
      return { success: true, data: res.data };
    } catch (error) {
      const errMsg = error.response?.data?.message || 'Failed to request reset.';
      return { success: false, message: errMsg };
    }
  };

  // Reset password
  const resetPassword = async (token, password) => {
    try {
      const res = await API.post('/auth/reset-password', { token, password });
      return { success: true, message: res.data.message };
    } catch (error) {
      const errMsg = error.response?.data?.message || 'Reset failed.';
      return { success: false, message: errMsg };
    }
  };

  // Logout action
  const logout = async () => {
    try {
      await API.post('/auth/logout');
    } catch (e) {
      console.error('Logout error on server', e);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
    }
  };

  // Update profile
  const updateProfile = async (profileData) => {
    try {
      const res = await API.put('/users/profile', profileData);
      const updatedUser = {
        ...user,
        firstName: res.data.data.firstName,
        lastName: res.data.data.lastName,
        phone: res.data.data.phone,
        specialization: res.data.data.specialization,
        experience: res.data.data.experience,
        bio: res.data.data.bio,
        consultationFee: res.data.data.consultationFee,
        availability: res.data.data.availability,
      };
      
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      return { success: true, user: updatedUser };
    } catch (error) {
      const errMsg = error.response?.data?.message || 'Failed to update profile';
      return { success: false, message: errMsg };
    }
  };

  // Upload Profile Image
  const uploadProfilePic = async (file) => {
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await API.post('/users/profile-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const fileUrl = res.data.profileImage;
      const updatedUser = { ...user, profileImage: fileUrl };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      return { success: true, profileImage: fileUrl };
    } catch (error) {
      const errMsg = error.response?.data?.message || 'Upload failed';
      return { success: false, message: errMsg };
    }
  };

  // Change Password
  const changeUserPassword = async (oldPassword, newPassword) => {
    try {
      await API.put('/users/change-password', { oldPassword, newPassword });
      return { success: true, message: 'Password changed successfully' };
    } catch (error) {
      const errMsg = error.response?.data?.message || 'Password update failed';
      return { success: false, message: errMsg };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        forgotPassword,
        resetPassword,
        updateProfile,
        uploadProfilePic,
        changeUserPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
