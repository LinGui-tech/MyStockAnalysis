import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiService from '../services/apiService';

// Profile Page Component
const Profile = () => {
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [userInfo, setUserInfo] = useState({
    username: 'John Doe',
    email: 'john@example.com',
    firstName: 'John',
    lastName: 'Doe',
    phone: '+1234567890',
    createdAt: new Date().toISOString()
  });
  const [formData, setFormData] = useState(userInfo);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      const response = await apiService.getUserProfile();
      if (response && response.data) {
        const profileData = response.data;
        console.log('Profile data received:', profileData);
        
        setUserInfo({
          username: profileData.username || profileData.email || 'User',
          email: profileData.email || '',
          firstName: profileData.firstName || '',
          lastName: profileData.lastName || '',
          phone: profileData.phone || '',
          createdAt: profileData.createdAt || new Date().toISOString()
        });
        setFormData({
          username: profileData.username || profileData.email || 'User',
          email: profileData.email || '',
          firstName: profileData.firstName || '',
          lastName: profileData.lastName || '',
          phone: profileData.phone || '',
          createdAt: profileData.createdAt || new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('Failed to load user profile:', error);
      setMessage('Failed to load user profile');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiService.updateUserProfile(formData);
      setUserInfo(formData);
      setEditing(false);
      setMessage('Profile updated successfully');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage(error.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage('Passwords do not match!');
      return;
    }
    
    setLoading(true);
    try {
      await apiService.changePassword({
        old_password: passwordData.currentPassword,
        new_password: passwordData.newPassword,
        new_password_confirm: passwordData.confirmPassword
      });
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setShowPasswordForm(false);
      setMessage('Password changed successfully');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage(error.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-gray-950 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 pt-24 pb-8">
        <h1 className="text-4xl font-bold text-white mb-8">Personal Profile</h1>

      {message && (
        <div className={`mb-4 p-4 rounded font-medium ${message.includes('successfully') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6 flex flex-col">
        {/* Basic Information */}
        <div className="bg-gray-900 rounded-lg shadow-md p-6 border-t-4 border-yellow-400 flex-1">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold text-white">Basic Information</h2>
            <button
              onClick={() => {
                setEditing(!editing);
                setFormData(userInfo);
              }}
              className="text-yellow-400 hover:text-yellow-300 text-sm font-semibold"
            >
              {editing ? 'Cancel' : '✎ Edit'}
            </button>
          </div>

          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-yellow-400 rounded-full flex items-center justify-center text-2xl font-bold text-gray-950 mx-auto">
              {(userInfo.firstName[0] || 'U').toUpperCase()}
            </div>
            <p className="mt-3 font-semibold text-white">{userInfo.firstName} {userInfo.lastName}</p>
          </div>

          {editing ? (
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-white mb-1">Username</label>
                <input
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-yellow-400 bg-gray-800 text-white placeholder-gray-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-white mb-1">Email</label>
                <input
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-yellow-400 bg-gray-800 text-white placeholder-gray-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white mb-1">First Name</label>
                  <input
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-yellow-400 bg-gray-800 text-white placeholder-gray-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-1">Last Name</label>
                  <input
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-yellow-400 bg-gray-800 text-white placeholder-gray-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-white mb-1">Phone</label>
                <input
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-yellow-400 bg-gray-800 text-white placeholder-gray-500"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2 bg-yellow-400 text-gray-950 rounded-lg hover:bg-yellow-500 disabled:bg-yellow-600 font-semibold transition shadow-md"
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          ) : (
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-yellow-400 font-medium">Username</p>
                <p className="font-semibold text-gray-400">{userInfo.username}</p>
              </div>
              <div>
                <p className="text-yellow-400 font-medium">Email</p>
                <p className="font-semibold text-gray-400">{userInfo.email}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-yellow-400 font-medium">First Name</p>
                  <p className="font-semibold text-gray-400">{userInfo.firstName}</p>
                </div>
                <div>
                  <p className="text-yellow-400 font-medium">Last Name</p>
                  <p className="font-semibold text-gray-400">{userInfo.lastName}</p>
                </div>
              </div>
              <div>
                <p className="text-yellow-400 font-medium">Phone</p>
                <p className="font-semibold text-gray-400">{userInfo.phone}</p>
              </div>
            </div>
          )}
        </div>
        </div>

        {/* Account Actions */}
        <div className="space-y-6 flex flex-col">
          {/* Change Password */}
          <div className="bg-gray-900 rounded-lg shadow-md p-6 border-t-4 border-yellow-400">
            <h2 className="text-lg font-semibold text-white mb-4">Change Password</h2>
            <button
              onClick={() => setShowPasswordForm(!showPasswordForm)}
              className="px-4 py-2 bg-yellow-400 text-gray-950 rounded-lg hover:bg-yellow-500 text-sm font-semibold shadow-md"
            >
              {showPasswordForm ? 'Cancel' : 'Change Password'}
            </button>

            {showPasswordForm && (
              <form onSubmit={handleChangePassword} className="space-y-4 mt-4">
                <div>
                  <label className="block text-sm font-medium text-white mb-1">Current Password</label>
                  <input
                    name="currentPassword"
                    type="password"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                    className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-yellow-400 bg-gray-800 text-white placeholder-gray-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-1">New Password</label>
                  <input
                    name="newPassword"
                    type="password"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-yellow-400 bg-gray-800 text-white placeholder-gray-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-1">Confirm Password</label>
                  <input
                    name="confirmPassword"
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-yellow-400 bg-gray-800 text-white placeholder-gray-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2 bg-yellow-400 text-gray-950 rounded-lg hover:bg-yellow-500 disabled:bg-yellow-600 font-semibold transition shadow-md"
                >
                  {loading ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            )}
          </div>

          {/* Account Information */}
          <div className="bg-gray-900 rounded-lg shadow-md p-6 border-t-4 border-yellow-400 flex-1">
            <h2 className="text-lg font-semibold text-white mb-4">Account Information</h2>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-yellow-400 font-medium">Account Status</p>
                <p className="font-semibold"><span className="px-2 py-1 bg-green-900 text-green-200 rounded text-xs">Active</span></p>
              </div>
              <div>
                <p className="text-yellow-400 font-medium">Member Since</p>
                <p className="font-semibold text-gray-400">
                  {userInfo.createdAt ? new Date(userInfo.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default Profile;
