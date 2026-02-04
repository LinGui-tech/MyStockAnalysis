import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import apiService from '../services/apiService';

// Direct Password Reset page component
const ForgotPassword = () => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    username_or_email: '',
    new_password: '',
    confirm_password: ''
  });
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  // Handle form input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!formData.username_or_email) newErrors.username_or_email = 'Please enter your username or email!';
    else if (formData.username_or_email.length < 3) newErrors.username_or_email = 'Username or email must be at least 3 characters!';
    
    if (!formData.new_password) newErrors.new_password = 'Please enter your new password!';
    else if (formData.new_password.length < 6) newErrors.new_password = 'Password must be at least 6 characters!';
    
    if (!formData.confirm_password) newErrors.confirm_password = 'Please confirm your new password!';
    else if (formData.new_password !== formData.confirm_password) newErrors.confirm_password = 'The two passwords do not match!';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      await apiService.directPasswordReset({
        email: formData.username_or_email,
        newPassword: formData.new_password
      });
      alert('Password reset successful! Please login with your new password');
      setTimeout(() => navigate('/login'), 2000);
    } catch (error) {
      setErrors({ submit: error.message || 'Password reset failed' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-gray-950 min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-gray-900 rounded-lg shadow-lg p-8 border border-gray-800">
        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold text-white mb-2">Reset Password</h2>
          <p className="text-gray-400 text-sm">Enter your username or email and new password to reset your password</p>
        </div>
        
        {errors.submit && (
          <div className="mb-4 p-3 bg-red-900 text-red-200 rounded text-sm border border-red-700">
            {errors.submit}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-white mb-1">Username or Email</label>
            <input 
              name="username_or_email"
              type="text"
              value={formData.username_or_email}
              onChange={handleInputChange}
              placeholder="Please enter your username or email address"
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none transition bg-gray-800 text-white placeholder-gray-500 ${
                errors.username_or_email ? 'border-red-500' : 'border-gray-700'
              }`}
            />
            {errors.username_or_email && <p className="mt-1 text-sm text-red-400">{errors.username_or_email}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-1">New Password</label>
            <input 
              name="new_password"
              type="password"
              value={formData.new_password}
              onChange={handleInputChange}
              placeholder="Please enter your new password"
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none transition bg-gray-800 text-white placeholder-gray-500 ${
                errors.new_password ? 'border-red-500' : 'border-gray-700'
              }`}
            />
            {errors.new_password && <p className="mt-1 text-sm text-red-400">{errors.new_password}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-1">Confirm New Password</label>
            <input 
              name="confirm_password"
              type="password"
              value={formData.confirm_password}
              onChange={handleInputChange}
              placeholder="Please enter your new password again"
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none transition bg-gray-800 text-white placeholder-gray-500 ${
                errors.confirm_password ? 'border-red-500' : 'border-gray-700'
              }`}
            />
            {errors.confirm_password && <p className="mt-1 text-sm text-red-400">{errors.confirm_password}</p>}
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full py-2 px-4 bg-yellow-400 text-gray-950 rounded-lg font-medium hover:bg-yellow-500 disabled:bg-yellow-600 transition"
          >
            {loading ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-gray-700 text-center">
          <Link to="/login" className="text-yellow-400 hover:text-yellow-300 text-sm">← Back to Login</Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
