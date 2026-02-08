"use client";

import type { User } from '@/lib/data';
import { createContext } from 'react';

export type SignupData = Pick<User, 'name' | 'email' | 'role' | 'departmentId'>;

export type AuthContextType = {
  user: User | null | undefined; // undefined: loading, null: no user
  allUsers: User[];
  login: (email: string) => boolean;
  logout: () => void;
  signup: (userData: SignupData) => void;
  updateUser: (userId: string, updates: Partial<User>) => void;
};

export const AuthContext = createContext<AuthContextType | undefined>(undefined);
