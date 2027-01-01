import { useState, useCallback } from 'react';
import api, { unwrapData } from '../api/axios';
import { tokenStorage } from '../api/tokenStorage';
import { AuthContext } from './AuthContext';

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => tokenStorage.getAccessToken());
  const [user, setUser] = useState(() => tokenStorage.getUser());

  const persistAuth = useCallback((payload) => {
    const userData = payload?.user || null;
    const accessToken = payload?.tokens?.access?.token || null;
    const refreshToken = payload?.tokens?.refresh?.token || null;

    setToken(accessToken);
    setUser(userData);
    tokenStorage.setSession({ accessToken, refreshToken, user: userData });

    return userData;
  }, []);

  const login = async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    return persistAuth(unwrapData(response));
  };

  const register = async (payload) => {
    const response = await api.post('/auth/register', payload);
    return persistAuth(unwrapData(response));
  };

  const refreshProfile = async () => {
    const response = await api.get('/auth/me');
    const profile = unwrapData(response);
    if (profile) {
      setUser(profile);
      tokenStorage.setSession({ user: profile });
    }
    return profile;
  };

  const logout = async () => {
    const refreshToken = tokenStorage.getRefreshToken();
    try {
      if (refreshToken) {
        await api.post('/auth/logout', { refreshToken });
      }
    } catch {
      // Clear local session even if server token was already revoked
    } finally {
      setToken(null);
      setUser(null);
      tokenStorage.clearSession();
    }
  };

  const logoutAll = async () => {
    try {
      await api.post('/auth/logout-all');
    } catch {
      // Clear local session regardless
    } finally {
      setToken(null);
      setUser(null);
      tokenStorage.clearSession();
    }
  };

  const authValue = {
    user,
    token,
    login,
    register,
    logout,
    logoutAll,
    refreshProfile,
    isAuthenticated: !!token && !!user,
    isVendor: user?.role === 'VENDOR',
    isCustomer: user?.role === 'CUSTOMER',
    isAdmin: user?.role === 'ADMIN',
  };

  return <AuthContext.Provider value={authValue}>{children}</AuthContext.Provider>;
};
