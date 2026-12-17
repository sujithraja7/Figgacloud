import React, { createContext, useState, useEffect, useCallback } from 'react';
import { googleAuth, getCurrentUser, loginUser, registerUser } from '../services/api';
import { STORAGE_KEYS } from '../utils/constants';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true); // true while checking stored JWT
  const [error, setError] = useState(null);

  // ── Bootstrap: check for existing JWT on app start ──────────────────────
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem(STORAGE_KEYS.JWT);
      if (!storedToken) {
        setLoading(false);
        return;
      }
      try {
        setToken(storedToken);
        const data = await getCurrentUser();
        setUser(data.user || data);
      } catch {
        // Token is invalid or expired — clear it
        localStorage.removeItem(STORAGE_KEYS.JWT);
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  // ── Login: exchange Google credential for app JWT ─────────────────────────
  const login = useCallback(async (googleCredential) => {
    setError(null);
    try {
      const data = await googleAuth(googleCredential);
      const { token: jwt, user: userData } = data;
      localStorage.setItem(STORAGE_KEYS.JWT, jwt);
      setToken(jwt);
      setUser(userData);
      return true;
    } catch (err) {
      const message =
        err.response?.data?.message ||
        'Authentication failed. Please try again.';
      setError(message);
      return false;
    }
  }, []);

  // ── Login with email & password ───────────────────────────────────────────
  const loginWithEmail = useCallback(async (email, password) => {
    setError(null);
    try {
      const data = await loginUser({ email, password });
      const { token: jwt, user: userData } = data;
      localStorage.setItem(STORAGE_KEYS.JWT, jwt);
      setToken(jwt);
      setUser(userData);
      return { success: true };
    } catch (err) {
      const message =
        err.response?.data?.message ||
        'Failed to sign in. Please check your credentials.';
      setError(message);
      return { success: false, message };
    }
  }, []);

  // ── Register with name, email & password ──────────────────────────────────
  const registerWithEmail = useCallback(async (name, email, password) => {
    setError(null);
    try {
      const data = await registerUser({ name, email, password });
      const { token: jwt, user: userData } = data;
      localStorage.setItem(STORAGE_KEYS.JWT, jwt);
      setToken(jwt);
      setUser(userData);
      return { success: true };
    } catch (err) {
      const message =
        err.response?.data?.message ||
        'Registration failed. Please try again.';
      setError(message);
      return { success: false, message };
    }
  }, []);

  // ── Logout: clear everything ──────────────────────────────────────────────
  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.JWT);
    setToken(null);
    setUser(null);
    setError(null);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const value = {
    user,
    token,
    loading,
    error,
    isAuthenticated: !!user && !!token,
    login,
    loginWithEmail,
    registerWithEmail,
    logout,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
