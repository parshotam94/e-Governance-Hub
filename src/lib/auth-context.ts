"use client";

import type { User } from '@/lib/data';
import { createContext } from 'react';

export type AuthContextType = {
  user: User | null | undefined; // undefined: loading, null: no user
  login: (email: string) => boolean;
  logout: () => void;
};

export const AuthContext = createContext<AuthContextType | undefined>(undefined);
