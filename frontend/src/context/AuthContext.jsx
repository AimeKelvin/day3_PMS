import React from 'react';
import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  async function loadUser() {
    try {
      const res = await api.get('/auth/me');
      setUser(res.data.user);
    } finally {
      setChecking(false);
    }
  }

  async function login(form) {
    const res = await api.post('/auth/login', form);
    setUser(res.data.user);
  }

  async function logout() {
    await api.post('/auth/logout');
    setUser(null);
  }

  useEffect(() => { loadUser(); }, []);

  return <AuthContext.Provider value={{ user, setUser, checking, login, logout }}>{children}</AuthContext.Provider>;
}
