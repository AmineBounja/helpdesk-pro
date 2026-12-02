import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { api } from '../api/client';
import type { AuthResponse, UserSummary } from '../types';

interface AuthContextValue {
  user: UserSummary | null;
  token: string | null;
  isAuthenticated: boolean;
  isStaff: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<UserSummary>;
  register: (fullName: string, email: string, password: string, department: string) => Promise<UserSummary>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('helpdesk_token'));
  const [user, setUser] = useState<UserSummary | null>(() => {
    const raw = localStorage.getItem('helpdesk_user');
    try {
      return raw ? (JSON.parse(raw) as UserSummary) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const onExpired = () => {
      setToken(null);
      setUser(null);
    };
    window.addEventListener('helpdesk:auth-expired', onExpired);
    return () => window.removeEventListener('helpdesk:auth-expired', onExpired);
  }, []);

  const persist = (data: AuthResponse) => {
    localStorage.setItem('helpdesk_token', data.token);
    localStorage.setItem('helpdesk_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const login = async (email: string, password: string) => {
    const { data } = await api.post<AuthResponse>('/api/auth/login', { email, password });
    return persist(data);
  };

  const register = async (fullName: string, email: string, password: string, department: string) => {
    const { data } = await api.post<AuthResponse>('/api/auth/register', { fullName, email, password, department });
    return persist(data);
  };

  const logout = () => {
    localStorage.removeItem('helpdesk_token');
    localStorage.removeItem('helpdesk_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        isStaff: user?.role === 'ADMIN' || user?.role === 'AGENT',
        isAdmin: user?.role === 'ADMIN',
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
