"use client";

import { Toaster } from "@/components/ui/toaster";
import type { User } from '@/lib/data';
import { users } from '@/lib/data';
import { useState, ReactNode, useEffect } from 'react';
import { AuthContext } from '@/lib/auth-context';

function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);

  useEffect(() => {
    // In a real app, you'd check for a token in localStorage here
    // For this mock, we'll just set it to null to indicate loading is finished
    const sessionUser = sessionStorage.getItem('egov-user');
    if (sessionUser) {
        const foundUser = users.find(u => u.id === sessionUser);
        setUser(foundUser || null);
    } else {
        setUser(null);
    }
  }, []);

  const login = (email: string) => {
    const foundUser = users.find((u) => u.email === email);
    if (foundUser) {
      setUser(foundUser);
      // In a real app, you'd store a token. We'll use sessionStorage for mock persistence.
      sessionStorage.setItem('egov-user', foundUser.id);
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem('egov-user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      {children}
      <Toaster />
    </AuthProvider>
  );
}
