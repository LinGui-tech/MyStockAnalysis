import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import apiService from '../services/apiService';

// Register page component
const Register = () => {
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    firstName: '',
    lastName: '',
    phone: '',
    password: '',
    confirmPassword: ''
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

  // Handle register form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!formData.username) newErrors.username = 'Please enter username!';
    else if (formData.username.length < 3) newErrors.username = 'Username must be at least 3 characters!';
    
    if (!formData.email) newErrors.email = 'Please enter email!';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Please enter a valid email!';
    
    if (!formData.password) newErrors.password = 'Please enter password!';
    else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters!';
    
    if (!formData.confirmPassword) newErrors.confirmPassword = 'Please confirm password!';
    else if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match!';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      await apiService.register({
        username: formData.username,
        email: formData.email,
        password: formData.password,
        firstName: formData.firstName || '',
        lastName: formData.lastName || '',
        phone_number: formData.phone || ''
      });
      
      setSuccessMessage('✓ Registration successful!');
      setFormData({
        username: '',
        email: '',
        firstName: '',
        lastName: '',
        phone: '',
        password: '',
        confirmPassword: ''
      });
      setErrors({});
      setTimeout(() => navigate('/login'), 1000);
    } catch (error) {
      setErrors({ submit: error.message || 'Registration failed' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 px-4 py-8">
      <div className="w-full max-w-md bg-gray-900 rounded-lg shadow-2xl p-8 border-t-4 border-yellow-400">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">Register</h2>
          <p className="text-yellow-400 font-medium">Create your account for Stock Analysis Platform</p>
        </div>
        
        {successMessage && (
          <div className="mb-4 p-4 bg-green-900 text-green-200 rounded-lg border border-green-700 text-sm font-medium flex items-center gap-2">
            <span className="text-lg">✓</span>
            {successMessage}
          </div>
        )}
        
        {errors.submit && (
          <div className="mb-4 p-3 bg-red-900 text-red-200 rounded text-sm">
            {errors.submit}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-1">Username</label>
            <input 
              name="username"
              type="text"
              value={formData.username}
              onChange={handleInputChange}
              placeholder="Please enter username"
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none transition bg-gray-800 text-white ${
                errors.username ? 'border-red-500' : 'border-gray-700'
              }`}
            />
            {errors.username && <p className="mt-1 text-sm text-red-400">{errors.username}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-200 mb-1">Email</label>
            <input 
              name="email"
              type="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="Please enter email"
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none transition bg-gray-800 text-white ${
                errors.email ? 'border-red-500' : 'border-gray-700'
              }`}
            />
            {errors.email && <p className="mt-1 text-sm text-red-400">{errors.email}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-200 mb-1">Phone (Optional)</label>
            <input 
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleInputChange}
              placeholder="Phone number"
              className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none transition bg-gray-800 text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">First Name (Optional)</label>
              <input 
                name="firstName"
                type="text"
                value={formData.firstName}
                onChange={handleInputChange}
                placeholder="First name"
                className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none transition bg-gray-800 text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">Last Name (Optional)</label>
              <input 
                name="lastName"
                type="text"
                value={formData.lastName}
                onChange={handleInputChange}
                placeholder="Last name"
                className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none transition bg-gray-800 text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-200 mb-1">Password</label>
            <input 
              name="password"
              type="password"
              value={formData.password}
              onChange={handleInputChange}
              placeholder="Please enter password"
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none transition bg-gray-800 text-white ${
                errors.password ? 'border-red-500' : 'border-gray-700'
              }`}
            />
            {errors.password && <p className="mt-1 text-sm text-red-400">{errors.password}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-200 mb-1">Confirm Password</label>
            <input 
              name="confirmPassword"
              type="password"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              placeholder="Please confirm password"
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none transition bg-gray-800 text-white ${
                errors.confirmPassword ? 'border-red-500' : 'border-gray-700'
              }`}
            />
            {errors.confirmPassword && <p className="mt-1 text-sm text-red-400">{errors.confirmPassword}</p>}
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full py-2 px-4 bg-yellow-400 text-gray-900 rounded-lg font-semibold hover:bg-yellow-500 disabled:bg-gray-600 transition shadow-md"
          >
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-gray-700 text-center">
          <p className="text-sm text-gray-400">
            Already have an account? <Link to="/login" className="text-yellow-400 font-semibold hover:text-yellow-300 underline">Login now</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
