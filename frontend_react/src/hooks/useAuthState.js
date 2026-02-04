import { useCallback } from 'react';
import { tokenService } from '../services/tokenService';
import apiService from '../services/apiService';

// Hook for managing authentication state and operations (simplified - only login check)
export const useAuthState = (setIsAuthenticated, setLoading, setUser) => {
  const checkAuthStatus = useCallback(async () => {
    try {
      const token = tokenService.getToken();
      if (token) {
        const userResponse = await apiService.getUserInfo();
        setIsAuthenticated(true);
        setUser(userResponse.data);
      } else {
        setIsAuthenticated(false);
        setUser(null);
      }
    } catch (error) {
      console.error('Authentication check failed:', error);
      tokenService.removeToken();
      setIsAuthenticated(false);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [setIsAuthenticated, setLoading, setUser]);

  const handleLogin = useCallback(async (userData) => {
    setIsAuthenticated(true);
    setUser(userData);
  }, [setIsAuthenticated, setUser]);

  const handleLogout = useCallback(() => {
    tokenService.removeToken();
    setIsAuthenticated(false);
    setUser(null);
  }, [setIsAuthenticated, setUser]);

  return {
    checkAuthStatus,
    handleLogin,
    handleLogout
  };
};
