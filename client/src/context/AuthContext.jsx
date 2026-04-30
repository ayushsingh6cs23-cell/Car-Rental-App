import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { getMe, login as loginApi, logout as logoutApi, signup as signupApi } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const bootstrapAuth = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const { data } = await getMe();
      setUser(data.user);
    } catch (error) {
      localStorage.removeItem('token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    bootstrapAuth();
  }, []);

  const login = async (payload) => {
    const { data } = await loginApi(payload);
    localStorage.setItem('token', data.token);
    setUser(data.user);
    toast.success('Welcome back!');
    return data;
  };

  const signup = async (payload) => {
    const { data } = await signupApi(payload);
    localStorage.setItem('token', data.token);
    setUser(data.user);
    toast.success('Account created successfully');
    return data;
  };

  const logout = async () => {
    try {
      await logoutApi();
    } catch (error) {
      // Ignore logout API errors and clear client state anyway.
    }
    localStorage.removeItem('token');
    setUser(null);
    toast.success('Logged out');
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      signup,
      logout,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
