import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Card, { CardHeader, CardTitle, CardBody } from '../../components/ui/Card';
import { FiUser, FiMail, FiPhone, FiLock, FiCamera, FiCheckCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

const PatientProfile = () => {
  const { user, updateProfile, uploadProfilePic, changeUserPassword } = useAuth();
  
  // Profile state
  const [profileForm, setProfileForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
  });
  const [profileLoading, setProfileLoading] = useState(false);

  // Security state
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [securityLoading, setSecurityLoading] = useState(false);

  // Profile Image upload
  const [uploadLoading, setUploadLoading] = useState(false);

  const handleProfileChange = (e) => {
    setProfileForm({ ...profileForm, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswordForm({ ...passwordForm, [e.target.name]: e.target.value });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!profileForm.firstName || !profileForm.lastName) {
      toast.error('First name and last name are required');
      return;
    }

    setProfileLoading(true);
    const result = await updateProfile(profileForm);
    setProfileLoading(false);

    if (result.success) {
      toast.success('Profile updated successfully');
    } else {
      toast.error(result.message);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!passwordForm.oldPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      toast.error('All fields are required');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters long');
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('Confirm password does not match');
      return;
    }

    setSecurityLoading(true);
    const result = await changeUserPassword(passwordForm.oldPassword, passwordForm.newPassword);
    setSecurityLoading(false);

    if (result.success) {
      toast.success('Password updated successfully');
      setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } else {
      toast.error(result.message);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file (PNG/JPG)');
      return;
    }

    setUploadLoading(true);
    const result = await uploadProfilePic(file);
    setUploadLoading(false);

    if (result.success) {
      toast.success('Profile image updated successfully');
    } else {
      toast.error(result.message);
    }
  };

  const getProfileImage = () => {
    if (user && user.profileImage) {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      return user.profileImage.startsWith('http')
        ? user.profileImage
        : `${backendUrl}${user.profileImage}`;
    }
    return null;
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-100">
          Profile Settings
        </h1>
        <p className="text-sm text-slate-400">
          Manage your personal details, uploads, and account passwords security settings
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Side: Avatar Column */}
        <div className="md:col-span-1 space-y-6">
          <Card hoverable={false} className="border border-slate-800 text-center flex flex-col items-center py-8">
            <div className="relative group cursor-pointer mb-5">
              {getProfileImage() ? (
                <img
                  src={getProfileImage()}
                  alt="Avatar"
                  className="w-28 h-28 rounded-full object-cover ring-4 ring-cyan-500/25 transition group-hover:opacity-75"
                />
              ) : (
                <div className="w-28 h-28 rounded-full bg-gradient-to-br from-cyan-500 to-cyan-600 text-slate-950 flex items-center justify-center font-bold text-3xl group-hover:opacity-75">
                  {user?.firstName[0]}{user?.lastName[0]}
                </div>
              )}
              
              <label className="absolute bottom-0 right-0 p-2 rounded-full bg-cyan-500 text-slate-950 cursor-pointer shadow-lg hover:scale-105 transition">
                <FiCamera className="w-4 h-4" />
                <input
                  type="file"
                  onChange={handleImageUpload}
                  className="hidden"
                  accept="image/*"
                  disabled={uploadLoading}
                />
              </label>
            </div>

            <h3 className="font-bold text-slate-100 text-base leading-snug">
              {user?.firstName} {user?.lastName}
            </h3>
            <p className="text-xs text-slate-500 capitalize mt-0.5">{user?.role} Portal</p>
            <p className="text-xs text-cyan-400 font-semibold mt-4 bg-cyan-950/40 px-3 py-1 rounded-full border border-cyan-800/30">
              Verified Patient
            </p>
          </Card>
        </div>

        {/* Right Side: Forms Column */}
        <div className="md:col-span-2 space-y-8">
          {/* General Information */}
          <Card hoverable={false} className="border border-slate-800">
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
            </CardHeader>
            <form onSubmit={handleProfileSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="First Name"
                  name="firstName"
                  value={profileForm.firstName}
                  onChange={handleProfileChange}
                  icon={FiUser}
                  required
                />
                <Input
                  label="Last Name"
                  name="lastName"
                  value={profileForm.lastName}
                  onChange={handleProfileChange}
                  icon={FiUser}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Email (Cannot change)"
                  name="email"
                  type="email"
                  value={user?.email || ''}
                  icon={FiMail}
                  disabled
                  className="opacity-60"
                />
                <Input
                  label="Phone Number"
                  name="phone"
                  value={profileForm.phone}
                  onChange={handleProfileChange}
                  icon={FiPhone}
                />
              </div>

              <div className="flex justify-end pt-2">
                <Button type="submit" loading={profileLoading}>
                  Save Changes
                </Button>
              </div>
            </form>
          </Card>

          {/* Change Password */}
          <Card hoverable={false} className="border border-slate-800">
            <CardHeader>
              <CardTitle>Security Settings</CardTitle>
            </CardHeader>
            <form onSubmit={handlePasswordSubmit} className="space-y-5">
              <Input
                label="Current Password"
                name="oldPassword"
                type="password"
                placeholder="••••••••"
                value={passwordForm.oldPassword}
                onChange={handlePasswordChange}
                icon={FiLock}
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="New Password"
                  name="newPassword"
                  type="password"
                  placeholder="••••••••"
                  value={passwordForm.newPassword}
                  onChange={handlePasswordChange}
                  icon={FiLock}
                  required
                />
                <Input
                  label="Confirm New Password"
                  name="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  value={passwordForm.confirmPassword}
                  onChange={handlePasswordChange}
                  icon={FiLock}
                  required
                />
              </div>

              <div className="flex justify-end pt-2">
                <Button type="submit" loading={securityLoading}>
                  Change Password
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default PatientProfile;
