import { createContext, useContext, useState, type ReactNode } from 'react';
import { api, session } from './api';
import type { User } from './types';

interface AuthState {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(session.user);

  const keep = ({ token, user }: { token: string; user: User }) => {
    session.save(token, user);
    setUser(user);
  };

  const value: AuthState = {
    user,
    login: async (email, password) => keep(await api.login(email, password)),
    register: async (name, email, password) => keep(await api.register(name, email, password)),
    logout: () => {
      session.clear();
      setUser(null);
    },
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
