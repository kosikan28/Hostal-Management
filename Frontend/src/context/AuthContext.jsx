import { createContext, useContext, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  const login = async (username, password) => {
    const { data } = await api.post('/api/auth/login', { username: username.trim(), password });
    const loggedInUser = {
      username: data.username ?? username,
      role: data.role ?? 'RESIDENT',
    };
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(loggedInUser));
    setUser(loggedInUser);
    return data;
  };

  const register = (username, password) => {
    return api.post('/api/auth/register', { username: username.trim(), password });
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const normalizedRole = user?.role?.toUpperCase().replace(/^ROLE_/, '');
  const isAdmin = normalizedRole === 'ADMIN' || normalizedRole === 'WARDEN';

  return (
    <AuthContext.Provider value={{ user, isAdmin, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
