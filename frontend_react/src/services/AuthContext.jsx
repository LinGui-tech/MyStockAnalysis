import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuthState } from '../hooks/useAuthState';

// Create authentication context
const AuthContext = createContext();

// AuthProvider component: provides authentication state management (login check only)
export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  // Get authentication methods from custom hook
  const { checkAuthStatus, handleLogin, handleLogout } = useAuthState(
    setIsAuthenticated,
    setLoading,
    setUser
  );

  // Check authentication status on mount
  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  // Build context value with all auth state and methods
  const value = {
    isAuthenticated,
    user,
    loading,
    authLoading: loading,
    login: handleLogin,
    logout: handleLogout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom Hook: convenient for components to get authentication state
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export default AuthContext;
