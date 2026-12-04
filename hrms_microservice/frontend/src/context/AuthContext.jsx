import { createContext, useContext, useState, useEffect } from 'react';
import { hrmsApi } from '../api/hrmsApi';

const AuthContext = createContext(null);
const STORAGE_KEY = 'hrms_user_session';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (user) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  }, [user]);

  const login = async (empId, password) => {
    const res = await hrmsApi.login(empId, password);
    if (typeof res === 'string' && res.toLowerCase().includes('success')) {
      let profile = null;
      try {
        profile = await hrmsApi.getEmployeeById(empId);
      } catch {
        profile = null;
      }
      const sessionUser = {
        empId: Number(empId),
        emp_name: profile?.emp_name || `Employee #${empId}`,
        designation: profile?.designation || 'USER',
        stack: profile?.stack || '',
        email: profile?.email || '',
      };
      setUser(sessionUser);
      return sessionUser;
    }
    throw new Error(typeof res === 'string' ? res : 'Invalid credentials');
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
