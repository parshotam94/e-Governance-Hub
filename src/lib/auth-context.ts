
"use client";

import type { User, Complaint, Department } from '@/lib/data';
import { createContext } from 'react';

export type SignupData = Pick<User, 'name' | 'email' | 'role' | 'departmentId'> & {
  newDepartmentName?: string;
};

// This represents the data needed to create a new complaint from the form
export type NewComplaintData = Omit<Complaint, 'id' | 'token' | 'citizenId' | 'status' | 'createdAt' | 'updatedAt' | 'assignedTo'>;

export type NewDepartmentData = Omit<Department, 'id'>;

export type AuthContextType = {
  user: User | null | undefined; // undefined: loading, null: no user
  allUsers: User[];
  departments: Department[];
  complaints: Complaint[];
  isAuthLoaded: boolean;
  login: (email: string) => boolean;
  logout: () => void;
  signup: (userData: SignupData) => void;
  updateUser: (userId: string, updates: Partial<User>) => void;
  deleteUser: (userId: string) => void;
  addComplaint: (complaintData: NewComplaintData) => void;
  updateComplaint: (complaintId: string, updates: Partial<Complaint>) => void;
  deleteComplaint: (complaintId: string) => void;
  addDepartment: (departmentData: NewDepartmentData) => void;
  updateDepartment: (departmentId: string, updates: Partial<Department>) => void;
  deleteDepartment: (departmentId: string) => void;
  approveHodRequest: (userId: string) => void;
  rejectHodRequest: (userId: string) => void;
  adminAddDepartment: (departmentName: string, hodName: string, hodEmail: string) => void;
  adminUpdateDepartmentAndHod: (departmentId: string, departmentName: string, hodName: string, hodEmail: string) => void;
};

export const AuthContext = createContext<AuthContextType | undefined>(undefined);
