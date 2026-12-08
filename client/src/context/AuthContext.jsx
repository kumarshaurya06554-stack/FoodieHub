import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getAuthToken, setUnauthorizedHandler } from '../services/apiClient';
import {
  fetchCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../services/authService';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { showToast } = useToast();
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const handleUnauthorized = useCallback(
    (reason) => {
      logoutUser();
      setUser(null);
      if (reason) {
        showToast(reason, 'error');
      }
    },
    [showToast]
  );

  useEffect(() => {
    setUnauthorizedHandler(handleUnauthorized);
    return () => setUnauthorizedHandler(null);
  }, [handleUnauthorized]);

  const refreshProfile = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setUser(null);
      setAuthLoading(false);
      return null;
    }

    setAuthLoading(true);
    try {
      const profile = await fetchCurrentUser();
      setUser(profile);
      return profile;
    } catch {
      logoutUser();
      setUser(null);
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const login = useCallback(
    async (credentials) => {
      const data = await loginUser(credentials);
      setUser(data.user);
      showToast(`Welcome back, ${data.user.name}!`, 'success');
      return data.user;
    },
    [showToast]
  );

  const register = useCallback(
    async (payload) => {
      const data = await registerUser(payload);
      setUser(data.user);
      showToast(`Welcome to FoodieHub, ${data.user.name}!`, 'success');
      return data.user;
    },
    [showToast]
  );

  const logout = useCallback(() => {
    logoutUser();
    setUser(null);
    showToast('You have been signed out.', 'info');
  }, [showToast]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      authLoading,
      login,
      register,
      logout,
      refreshProfile,
    }),
    [user, authLoading, login, register, logout, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}

