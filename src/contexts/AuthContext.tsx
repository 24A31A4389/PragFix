import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, UserRole, StaffRole } from '@/types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  switchRole: (role: UserRole, staffRole?: StaffRole) => void; // Demo purposes
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Demo users for showcase
const demoUsers: Record<string, User> = {
  student: {
    id: '1',
    name: 'Alex Thompson',
    email: 'alex@campus.edu',
    role: 'student',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  admin: {
    id: '2',
    name: 'Dr. Sarah Chen',
    email: 'sarah.chen@campus.edu',
    role: 'admin',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  staff: {
    id: '3',
    name: 'Mike Rodriguez',
    email: 'mike.r@campus.edu',
    role: 'staff',
    staffRole: 'electrician',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for stored auth
    const stored = localStorage.getItem('campusfix_user');
    if (stored) {
      setUser(JSON.parse(stored));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    // Demo: Accept any email and log in as student
    const newUser: User = {
      id: crypto.randomUUID(),
      name: email.split('@')[0],
      email,
      role: 'student',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setUser(newUser);
    localStorage.setItem('campusfix_user', JSON.stringify(newUser));
  };

  const register = async (name: string, email: string, password: string) => {
    const newUser: User = {
      id: crypto.randomUUID(),
      name,
      email,
      role: 'student',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setUser(newUser);
    localStorage.setItem('campusfix_user', JSON.stringify(newUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('campusfix_user');
  };

  const switchRole = (role: UserRole, staffRole?: StaffRole) => {
    const baseUser = demoUsers[role];
    const newUser = { ...baseUser, staffRole };
    setUser(newUser);
    localStorage.setItem('campusfix_user', JSON.stringify(newUser));
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, switchRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
