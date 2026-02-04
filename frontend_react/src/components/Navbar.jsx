import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';

// Navigation bar component
const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, user } = useAuth();

  // Handle logout
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Navigation items
  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: '📊' },
    { label: 'Stock List', path: '/stocks', icon: '📈' },
    { label: 'Collect Data', path: '/batch-data', icon: '⚙️' },
    { label: 'Process Data', path: '/ai-analysis', icon: '🤖' },
    { label: 'AI Diagnosis', path: '/ai-diagnosis', icon: '💡' }
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 bg-gray-950 text-white shadow-lg z-40 border-b-2 border-yellow-400">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <h2 className="text-xl font-bold whitespace-nowrap text-yellow-400">Stock Process</h2>
          <div className="hidden md:flex items-center gap-6">
            {navItems.map(item => (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`px-3 py-2 text-sm font-medium rounded transition-colors ${
                  location.pathname === item.path
                    ? 'bg-yellow-400 text-gray-950 shadow-md'
                    : 'text-gray-300 hover:bg-gray-800'
                }`}
              >
                {item.icon} {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-300">{user?.username || 'User'}</span>
          <div className="flex items-center justify-center w-8 h-8 bg-yellow-400 rounded-full text-sm font-bold text-gray-950">
            {(user?.username || 'U')[0]}
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded text-sm font-medium transition-colors shadow-md"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
