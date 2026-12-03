import React, { createContext, useContext, useState, useEffect } from 'react';
import { userApi } from './api';

export interface User {
  id: string | number;
  name: string;
  email: string;
  role?: 'admin' | 'employee';
  avatar?: string;
  allowedCategories?: string[];
}

interface AuthContextType {
  user: User | null;
  staff: User | null;
  isLoading: boolean;
  loginUser: (token: string, user: User) => void;
  loginStaff: (token: string, staff: User) => void;
  refreshStaff: () => Promise<void>;
  logoutUser: () => void;
  logoutStaff: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  staff: null,
  isLoading: true,
  loginUser: () => {},
  loginStaff: () => {},
  refreshStaff: async () => {},
  logoutUser: () => {},
  logoutStaff: () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [staff, setStaff] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check local storage for tokens on mount
    const userToken = localStorage.getItem('user_token');
    const userStr = localStorage.getItem('user_data');
    if (userToken && userStr) {
      try {
        setUser(JSON.parse(userStr));
      } catch (e) {}
    }

    const staffToken = localStorage.getItem('staff_token');
    const staffStr = localStorage.getItem('staff_data');
    if (staffToken && staffStr) {
      try {
        const parsed = JSON.parse(staffStr);
        const normalized: User = {
          ...parsed,
          allowedCategories: Array.isArray(parsed?.allowedCategories)
            ? parsed.allowedCategories
            : (Array.isArray(parsed?.allowed_categories) ? parsed.allowed_categories : []),
        };
        setStaff(normalized);
      } catch (e) {}
    }

    // Refresh staff profile from DB to keep allowedCategories in sync after admin changes.
    (async () => {
      try {
        if (staffToken) {
          const me = await userApi.getMe();
          if (me?.data) {
            const next = {
              id: me.data.id,
              name: me.data.name,
              email: me.data.email,
              role: me.data.role,
              avatar: me.data.avatar,
              allowedCategories: Array.isArray(me.data.allowed_categories) ? me.data.allowed_categories : [],
            } as User;
            localStorage.setItem('staff_data', JSON.stringify(next));
            setStaff(next);
          }
        }
      } catch (e: any) {
        // If token is invalid or expired, clear staff data
        if (e.response && (e.response.status === 401 || e.response.status === 403)) {
          localStorage.removeItem('staff_token');
          localStorage.removeItem('staff_data');
          localStorage.removeItem('token');
          setStaff(null);
        }
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const loginUser = (token: string, userData: User) => {
    localStorage.setItem('user_token', token);
    localStorage.setItem('user_data', JSON.stringify(userData));
    setUser(userData);
  };

  const loginStaff = (token: string, staffData: User) => {
    localStorage.setItem('staff_token', token);
    // Overwrite the generic 'token' for axios interceptor to work natively for staff endpoints
    localStorage.setItem('token', token); 
    const normalized: User = {
      ...staffData,
      allowedCategories: Array.isArray((staffData as any)?.allowedCategories)
        ? (staffData as any).allowedCategories
        : (Array.isArray((staffData as any)?.allowed_categories) ? (staffData as any).allowed_categories : []),
    };
    localStorage.setItem('staff_data', JSON.stringify(normalized));
    setStaff(normalized);
  };

  const refreshStaff = async () => {
    const staffToken = localStorage.getItem('staff_token');
    if (!staffToken) return;
    try {
      const me = await userApi.getMe();
      if (!me?.data) return;
      const next = {
        id: me.data.id,
        name: me.data.name,
        email: me.data.email,
        role: me.data.role,
        avatar: me.data.avatar,
        allowedCategories: Array.isArray(me.data.allowed_categories) ? me.data.allowed_categories : [],
      } as User;
      localStorage.setItem('staff_data', JSON.stringify(next));
      setStaff(next);
    } catch (e: any) {
      if (e.response && (e.response.status === 401 || e.response.status === 403)) {
        localStorage.removeItem('staff_token');
        localStorage.removeItem('staff_data');
        localStorage.removeItem('token');
        setStaff(null);
      }
    }
  };

  const logoutUser = () => {
    localStorage.removeItem('user_token');
    localStorage.removeItem('user_data');
    setUser(null);
  };

  const logoutStaff = () => {
    localStorage.removeItem('staff_token');
    localStorage.removeItem('staff_data');
    localStorage.removeItem('token');
    setStaff(null);
  };

  return (
    <AuthContext.Provider value={{ user, staff, isLoading, loginUser, loginStaff, refreshStaff, logoutUser, logoutStaff }}>
      {children}
    </AuthContext.Provider>
  );
};
