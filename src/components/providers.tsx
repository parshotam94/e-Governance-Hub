"use client";

import { Toaster } from "@/components/ui/toaster";
import type { User, Complaint } from '@/lib/data';
import { users as initialUsers, complaints as initialComplaints } from '@/lib/data';
import { useState, ReactNode, useEffect } from 'react';
import { AuthContext, type SignupData, type AuthContextType, type NewComplaintData } from '@/lib/auth-context';

function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [allUsers, setAllUsers] = useState<User[]>(initialUsers);
  const [complaints, setComplaints] = useState<Complaint[]>(initialComplaints);

  useEffect(() => {
    let currentUsers = initialUsers;
    try {
      const storedUsers = sessionStorage.getItem('egov-users');
      if (storedUsers) {
        const parsedUsers = JSON.parse(storedUsers).map((u: any) => ({
            ...u,
            createdAt: u.createdAt ? new Date(u.createdAt) : undefined,
            updatedAt: u.updatedAt ? new Date(u.updatedAt) : undefined,
        }));
        currentUsers = parsedUsers;
        setAllUsers(currentUsers);
      } else {
        sessionStorage.setItem('egov-users', JSON.stringify(initialUsers));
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

    try {
      const storedComplaints = sessionStorage.getItem('egov-complaints');
      if (storedComplaints) {
          const parsedComplaints = JSON.parse(storedComplaints).map((c: any) => ({
              ...c,
              createdAt: c.createdAt ? new Date(c.createdAt) : new Date(),
              updatedAt: c.updatedAt ? new Date(c.updatedAt) : new Date(),
          }));
          setComplaints(parsedComplaints);
      } else {
          sessionStorage.setItem('egov-complaints', JSON.stringify(initialComplaints));
      }
    } catch (e) {
        console.error("Failed to parse complaints from session storage", e);
        setComplaints(initialComplaints);
    }

  }, []);

  const updateUserInStorage = (users: User[]) => {
      setAllUsers(users);
      sessionStorage.setItem('egov-users', JSON.stringify(users));
  }
  
  const updateComplaintsInStorage = (complaints: Complaint[]) => {
      setComplaints(complaints);
      sessionStorage.setItem('egov-complaints', JSON.stringify(complaints));
  }

  const login = (email: string) => {
    const foundUser = allUsers.find((u) => u.email === email);
    if (foundUser && foundUser.approvalStatus !== 'pending') {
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
      
      // If the updated user is the currently logged-in user, update the user state too
      if (user?.id === userId) {
        setUser(currentUser => ({...currentUser!, ...updates}));
      }
  };

  const addComplaint = (complaintData: NewComplaintData) => {
    if (!user) return;
    const newComplaint: Complaint = {
        ...complaintData,
        id: `complaint-${Date.now()}`,
        token: `CMPL_${Date.now().toString().slice(-6)}`,
        citizenId: user.id,
        status: 'submitted',
        createdAt: new Date(),
        updatedAt: new Date(),
    };
    const updatedComplaints = [...complaints, newComplaint];
    updateComplaintsInStorage(updatedComplaints);
  };
  
  const updateComplaint = (complaintId: string, updates: Partial<Complaint>) => {
      const updatedComplaints = complaints.map(c => {
        if (c.id === complaintId) {
            const newUpdates = { ...c, ...updates, updatedAt: new Date() };
            if (updates.status === 'resolved') {
                newUpdates.imageUrl = ''; // Simulate image deletion
            }
            return newUpdates;
        }
        return c;
    });
    updateComplaintsInStorage(updatedComplaints);
  };


  return (
    <AuthContext.Provider value={{ user, allUsers, complaints, login, logout, signup, updateUser, addComplaint, updateComplaint }}>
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
