import React, { createContext, useContext, useState, useEffect } from 'react';
import * as api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('renoxa_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      localStorage.setItem('renoxa_token', token);
      fetchCurrentUser();
    } else {
      localStorage.removeItem('renoxa_token');
      setUser(null);
      setLoading(false);
    }
  }, [token]);

  const fetchCurrentUser = async () => {
    try {
      setLoading(true);
      const res = await api.getMe();
      setUser(res.data);
    } catch (err) {
      console.error('Failed to fetch user:', err);
      logoutUser();
    } finally {
      setLoading(false);
    }
  };

  const loginUser = async (credentials) => {
    const res = await api.login(credentials);
    const receivedToken = res.data.token;
    setToken(receivedToken);
    return res.data;
  };

  const logoutUser = () => {
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, token, setToken, loginUser, logoutUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
