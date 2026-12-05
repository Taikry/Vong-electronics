import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { AuthUserDTO, PermissionCode } from '@vong/shared';
import { apiRequest } from '../lib/api';

interface AuthContextValue {
  user: AuthUserDTO | null;
  loading: boolean;
  refreshMe: () => Promise<void>;
  login: (identifier: string, password: string) => Promise<AuthUserDTO>;
  register: (payload: {
    fullName: string;
    phone: string;
    email?: string;
    password: string;
  }) => Promise<AuthUserDTO>;
  logout: () => Promise<void>;
  hasPermission: (perm: PermissionCode) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUserDTO | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshMe = useCallback(async () => {
    try {
      const session = await apiRequest<{ authenticated: boolean; user: AuthUserDTO | null }>(
        '/auth/session'
      );
      setUser(session.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshMe();
  }, [refreshMe]);

  const login = async (identifier: string, password: string) => {
    const loggedIn = await apiRequest<AuthUserDTO>('/auth/login', {
      method: 'POST',
      body: { identifier, password }
    });
    setUser(loggedIn);
    return loggedIn;
  };

  const register = async (payload: {
    fullName: string;
    phone: string;
    email?: string;
    password: string;
  }) => {
    const created = await apiRequest<AuthUserDTO>('/auth/register', {
      method: 'POST',
      body: payload
    });
    setUser(created);
    return created;
  };

  const logout = async () => {
    await apiRequest('/auth/logout', { method: 'POST' });
    setUser(null);
  };

  const hasPermission = (perm: PermissionCode) => {
    if (!user || user.userType !== 'STAFF') return false;
    if (user.roles.includes('ADMINISTRATOR')) return true;
    return user.permissions.includes(perm);
  };

  return (
    <AuthContext.Provider value={{ user, loading, refreshMe, login, register, logout, hasPermission }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
