"use client";

import { Toaster } from "@/components/ui/toaster";
import type { User } from '@/lib/data';
import { users as initialUsers } from '@/lib/data';
import { useState, ReactNode, useEffect } from 'react';
import { AuthContext, type SignupData } from '@/lib/auth-context';

function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [allUsers, setAllUsers] = useState<User[]>(initialUsers);

  useEffect(() => {
    let currentUsers = initialUsers;
    try {
      const storedUsers = sessionStorage.getItem('egov-users');
      if (storedUsers) {
        // We need to parse dates correctly from JSON
        const parsedUsers = JSON.parse(storedUsers).map((u: any) => ({
            ...u,
            createdAt: u.createdAt ? new Date(u.createdAt) : undefined,
            updatedAt: u.updatedAt ? new Date(u.updatedAt) : undefined,
        }));
        currentUsers = parsedUsers;
        setAllUsers(currentUsers);
      }
    } catch (e) {
      console.error("Failed to parse users from session storage", e);
      currentUsers = initialUsers;
    }
    
    const sessionUser = sessionStorage.getItem('egov-user');
    if (sessionUser) {
        const foundUser = currentUsers.find(u => u.id === sessionUser);
        setUser(foundUser || null);
    } else {
        setUser(null);
    }
  }, []);

  const updateUserInStorage = (users: User[]) => {
      setAllUsers(users);
      sessionStorage.setItem('egov-users', JSON.stringify(users));
  }

  const login = (email: string) => {
    const foundUser = allUsers.find((u) => u.email === email);
    if (foundUser) {
      setUser(foundUser);
      sessionStorage.setItem('egov-user', foundUser.id);
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem('egov-user');
  };
  
  const signup = (userData: SignupData) => {
    const newUser: User = {
        ...userData,
        id: `user-${Date.now()}`,
        avatar: `avatar-${(allUsers.length % 7) + 1}`,
        approvalStatus: userData.role === 'employee' ? 'pending' : 'approved',
    };
    const updatedUsers = [...allUsers, newUser];
    updateUserInStorage(updatedUsers);
  };
  
  const updateUser = (userId: string, updates: Partial<User>) => {
      const updatedUsers = allUsers.map(u => 
        u.id === userId ? { ...u, ...updates } : u
      );
      updateUserInStorage(updatedUsers);
  };


  return (
    <AuthContext.Provider value={{ user, allUsers, login, logout, signup, updateUser }}>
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
