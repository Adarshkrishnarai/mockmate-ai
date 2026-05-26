import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../utils/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = async () => {
    try {
      const response = await api.get('/users/me');
      if (response.data.success) {
        // Fetch current subscription status to augment user record
        const subRes = await api.get('/subscriptions/active');
        const userObj = response.data.data;
        userObj.subscriptionPlan = subRes.data?.data?.plan || 'FREE';
        userObj.subscriptionStatus = subRes.data?.data?.status || 'ACTIVE';
        setUser(userObj);
      }
    } catch (err) {
      logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      loadUser();
    } else {
      setLoading(false);
    }

    const handleAuthExpired = () => {
      setUser(null);
    };

    window.addEventListener('auth-expired', handleAuthExpired);
    return () => window.removeEventListener('auth-expired', handleAuthExpired);
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      if (response.data.success) {
        const authData = response.data.data;
        localStorage.setItem('token', authData.accessToken);
        setUser({
          id: authData.id,
          name: authData.name,
          email: authData.email,
          roles: authData.roles,
          subscriptionPlan: authData.subscriptionPlan,
        });
        await loadUser(); // fully hydrate
        return { success: true };
      }
    } catch (err) {
      return {
        success: false,
        error: err.response?.data?.message || 'Login failed. Please check your credentials.',
      };
    } finally {
      setLoading(false);
    }
  };

  const signup = async (name, email, password) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/signup', { name, email, password });
      if (response.data.success) {
        return { success: true };
      }
    } catch (err) {
      return {
        success: false,
        error: err.response?.data?.message || 'Registration failed. Try again.',
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const loginWithOAuthToken = async (token) => {
    setLoading(true);
    localStorage.setItem('token', token);
    await loadUser();
  };

  const refreshUser = async () => {
    await loadUser();
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, loginWithOAuthToken, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
