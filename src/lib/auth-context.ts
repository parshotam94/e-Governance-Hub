"use client";

import type { User, Complaint } from '@/lib/data';
import { createContext } from 'react';

export type SignupData = Pick<User, 'name' | 'email' | 'role' | 'departmentId'>;

// This represents the data needed to create a new complaint from the form
export type NewComplaintData = Omit<Complaint, 'id' | 'token' | 'citizenId' | 'status' | 'createdAt' | 'updatedAt' | 'assignedTo'>;


export type AuthContextType = {
  user: User | null | undefined; // undefined: loading, null: no user
  allUsers: User[];
  complaints: Complaint[];
  login: (email: string) => boolean;
  logout: () => void;
  signup: (userData: SignupData) => void;
  updateUser: (userId: string, updates: Partial<User>) => void;
  addComplaint: (complaintData: NewComplaintData) => void;
  updateComplaint: (complaintId: string, updates: Partial<Complaint>) => void;
};

export const AuthContext = createContext<AuthContextType | undefined>(undefined);
