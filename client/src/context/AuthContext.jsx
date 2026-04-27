/**
 * AuthContext.jsx
 * ---------------
 * Manages the logged-in user throughout the app.
 *
 * How it works (faculty explanation):
 *  1. On app load, if a JWT token exists in localStorage, we call GET /api/auth/me
 *     to fetch the current user from the database.
 *  2. login()  → POST /api/auth/login  → saves JWT, sets user in state.
 *  3. register() → POST /api/auth/register → same as login.
 *  4. logout() → clears JWT from localStorage, resets user to null.
 *  5. If any API call returns 401 (expired/invalid token), a global event
 *     triggers logout automatically.
 */

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axiosInstance from '../api/axios.js';
import { loginUser, registerUser } from '../api/auth.api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true until we've checked localStorage

  // ── Logout helper (also called by the 401 event listener) ──────────────────
  const clearSession = useCallback(() => {
    localStorage.removeItem('token');
    delete axiosInstance.defaults.headers.common['Authorization'];
    setUser(null);
  }, []);

  // ── Listen for 401 events dispatched by the axios interceptor ───────────────
  useEffect(() => {
    window.addEventListener('auth:logout', clearSession);
    return () => window.removeEventListener('auth:logout', clearSession);
  }, [clearSession]);

  // ── On first mount: restore session from localStorage token ─────────────────
  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        const { data } = await axiosInstance.get('/api/auth/me');
        setUser(data.user);
      } catch {
        // Token invalid or expired — clear it
        clearSession();
      } finally {
        setLoading(false);
      }
    };
    restoreSession();
  }, []); // runs once on mount — no dependencies to avoid re-triggering loops

  // ── Login ────────────────────────────────────────────────────────────────────
  const login = useCallback(async (email, password) => {
    const { data } = await loginUser(email, password);
    localStorage.setItem('token', data.token);
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
    setUser(data.user);
    return data.user;
  }, []);

  // ── Register ─────────────────────────────────────────────────────────────────
  const register = useCallback(async (name, email, password, role) => {
    const { data } = await registerUser(name, email, password, role);
    localStorage.setItem('token', data.token);
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
    setUser(data.user);
    return data.user;
  }, []);

  // ── Logout ───────────────────────────────────────────────────────────────────
  const logout = useCallback(async () => {
    try { await axiosInstance.post('/api/auth/logout'); } catch { /* ignore */ }
    clearSession();
  }, [clearSession]);

  // ── Update user locally (e.g. after profile edit) ────────────────────────────
  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
