import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';
import { tokenService } from '../services/tokenService';
import apiService from '../services/apiService';

// Login page component
const Login = () => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const { login } = useAuth();
  const navigate = useNavigate();

  // Handle form input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Handle login form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!formData.email) newErrors.email = 'Please enter email!';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Please enter a valid email!';
    
    if (!formData.password) newErrors.password = 'Please enter password!';
    else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters!';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.login({
        email: formData.email,
        password: formData.password
      });
      
      tokenService.setToken(response.data.accessToken);
      login({
        username: response.data.user.username,
        id: response.data.user.id
      });
      
      navigate('/dashboard');
    } catch (error) {
      setErrors({ submit: error.message || 'Login failed' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 px-4">
      <div className="w-full max-w-md bg-gray-900 rounded-lg shadow-2xl p-8 border-t-4 border-yellow-400">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">Login</h2>
          <p className="text-yellow-400 font-medium">Welcome to Stock Analysis Platform</p>
        </div>
        
        {errors.submit && (
          <div className="mb-4 p-3 bg-red-900 text-red-200 rounded text-sm">
            {errors.submit}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-200 mb-1">Email</label>
            <input 
              id="email"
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
            <label htmlFor="password" className="block text-sm font-medium text-gray-200 mb-1">Password</label>
            <input 
              id="password"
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

          <button 
            type="submit"
            disabled={loading}
            className="w-full py-2 px-4 bg-yellow-400 text-gray-900 rounded-lg font-semibold hover:bg-yellow-500 disabled:bg-gray-600 transition shadow-md"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-gray-700 text-center space-y-2">
          <p className="text-sm text-gray-400">
            Don't have an account? <Link to="/register" className="text-yellow-400 font-semibold hover:text-yellow-300 underline">Register now</Link>
          </p>
          <p className="text-sm">
            <Link to="/forgot-password" className="text-yellow-400 font-semibold hover:text-yellow-300 underline">Forgot password?</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
