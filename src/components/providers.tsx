
"use client";

import { Toaster } from "@/components/ui/toaster";
import type { User, Complaint, Department } from '@/lib/data';
import { users as initialUsers, complaints as initialComplaints, departments as initialDepartments } from '@/lib/data';
import { useState, ReactNode, useEffect } from 'react';
import { AuthContext, type SignupData, type AuthContextType, type NewComplaintData, type NewDepartmentData } from '@/lib/auth-context';
import { ThemeProvider } from 'next-themes';
import { nanoid } from 'nanoid';

function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [allUsers, setAllUsers] = useState<User[]>(initialUsers);
  const [complaints, setComplaints] = useState<Complaint[]>(initialComplaints);
  const [departments, setDepartments] = useState<Department[]>(initialDepartments);
  const [isAuthLoaded, setIsAuthLoaded] = useState(false);

  useEffect(() => {
    let currentUsers = initialUsers;
    try {
      const storedUsers = localStorage.getItem('egov-users');
      if (storedUsers) {
        const parsedUsers = JSON.parse(storedUsers).map((u: any) => ({
            ...u,
            createdAt: u.createdAt ? new Date(u.createdAt) : undefined,
            updatedAt: u.updatedAt ? new Date(u.updatedAt) : undefined,
        }));
        currentUsers = parsedUsers;
        setAllUsers(currentUsers);
      } else {
        localStorage.setItem('egov-users', JSON.stringify(initialUsers));
      }
    } catch (e) {
      console.error("Failed to parse users from session storage", e);
      currentUsers = initialUsers;
    }
    
    const sessionUser = localStorage.getItem('egov-user');
    if (sessionUser) {
        const foundUser = currentUsers.find(u => u.id === sessionUser);
        setUser(foundUser || null);
    } else {
        setUser(null);
    }

    try {
      const storedComplaints = localStorage.getItem('egov-complaints');
      if (storedComplaints) {
          const parsedComplaints = JSON.parse(storedComplaints).map((c: any) => ({
              ...c,
              createdAt: c.createdAt ? new Date(c.createdAt) : new Date(),
              updatedAt: c.updatedAt ? new Date(c.updatedAt) : new Date(),
          }));
          setComplaints(parsedComplaints);
      } else {
          localStorage.setItem('egov-complaints', JSON.stringify(initialComplaints));
      }
    } catch (e) {
        console.error("Failed to parse complaints from session storage", e);
        setComplaints(initialComplaints);
    }

    try {
      const storedDepartments = localStorage.getItem('egov-departments');
      if (storedDepartments) {
          setDepartments(JSON.parse(storedDepartments));
      } else {
          localStorage.setItem('egov-departments', JSON.stringify(initialDepartments));
      }
    } catch (e) {
        console.error("Failed to parse departments from session storage", e);
        setDepartments(initialDepartments);
    }
    setIsAuthLoaded(true);
  }, []);

  const updateUserInStorage = (users: User[]) => {
      setAllUsers(users);
      localStorage.setItem('egov-users', JSON.stringify(users));
  }
  
  const updateComplaintsInStorage = (complaints: Complaint[]) => {
      setComplaints(complaints);
      localStorage.setItem('egov-complaints', JSON.stringify(complaints));
  }

  const updateDepartmentsInStorage = (departments: Department[]) => {
      setDepartments(departments);
      localStorage.setItem('egov-departments', JSON.stringify(departments));
  }

  const login = (email: string) => {
    const foundUser = allUsers.find((u) => u.email === email);
    if (foundUser && foundUser.approvalStatus !== 'pending') {
      setUser(foundUser);
      localStorage.setItem('egov-user', foundUser.id);
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('egov-user');
  };
  
  const signup = (userData: SignupData) => {
    const baseUser: Omit<User, 'approvalStatus'> = {
      ...userData,
      id: nanoid(),
      avatar: `avatar-${(allUsers.length % 7) + 1}`,
      role: userData.role,
    };

    let newUser: User;

    if (userData.role === 'hod') {
      newUser = {
        ...baseUser,
        approvalStatus: 'pending',
        requestedDepartmentName: userData.newDepartmentName,
      };
    } else {
      newUser = {
        ...baseUser,
        approvalStatus: userData.role === 'employee' ? 'pending' : 'approved',
      };
    }
    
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
  
  const deleteUser = (userId: string) => {
    // Don't allow self-deletion
    if (user?.id === userId) return;

    // Un-assign user from any complaints they are assigned to
    const updatedComplaints = complaints.map(complaint => {
      if (complaint.assignedTo?.includes(userId)) {
        return {
          ...complaint,
          assignedTo: complaint.assignedTo.filter(id => id !== userId)
        };
      }
      return complaint;
    });
    updateComplaintsInStorage(updatedComplaints);

    // Remove user from the list of all users
    const updatedUsers = allUsers.filter(u => u.id !== userId);
    updateUserInStorage(updatedUsers);
  };

  const addComplaint = (complaintData: NewComplaintData) => {
    if (!user) return;
    const newComplaint: Complaint = {
        ...complaintData,
        id: nanoid(),
        token: `CMPL_${nanoid(6).toUpperCase()}`,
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

  const deleteComplaint = (complaintId: string) => {
    const updatedComplaints = complaints.filter(c => c.id !== complaintId);
    updateComplaintsInStorage(updatedComplaints);
  };

  const addDepartment = (departmentData: NewDepartmentData) => {
    const newDepartment: Department = {
        ...departmentData,
        id: nanoid(),
    };
    const updatedDepartments = [...departments, newDepartment];
    updateDepartmentsInStorage(updatedDepartments);
  };
  
  const updateDepartment = (departmentId: string, updates: Partial<Department>) => {
      const updatedDepartments = departments.map(d => 
        d.id === departmentId ? { ...d, ...updates } : d
      );
      updateDepartmentsInStorage(updatedDepartments);
  };
  
  const deleteDepartment = (departmentId: string) => {
    const updatedDepartments = departments.filter(d => d.id !== departmentId);
    updateDepartmentsInStorage(updatedDepartments);
  };

  const approveHodRequest = (userId: string) => {
    const userToApprove = allUsers.find(u => u.id === userId);
    if (!userToApprove || userToApprove.role !== 'hod' || !userToApprove.requestedDepartmentName) {
        return;
    }

    const newDepartment: Department = {
        id: nanoid(),
        name: userToApprove.requestedDepartmentName,
        headId: userToApprove.id,
    };
    const updatedDepartments = [...departments, newDepartment];
    updateDepartmentsInStorage(updatedDepartments);

    const updatedUsers = allUsers.map(u => {
        if (u.id === userId) {
            const { requestedDepartmentName, ...userWithoutRequest } = u;
            return {
                ...(userWithoutRequest as User),
                approvalStatus: 'approved' as const,
                departmentId: newDepartment.id,
            };
        }
        return u;
    });
    updateUserInStorage(updatedUsers);
};

  const rejectHodRequest = (userId: string) => {
    const updatedUsers = allUsers.map(u =>
        u.id === userId ? { ...u, approvalStatus: 'rejected' as const } : u
    );
    updateUserInStorage(updatedUsers);
  };
  
  const adminAddDepartment = (departmentName: string, hodName: string, hodEmail: string) => {
    const newHod: User = {
      id: nanoid(),
      name: hodName,
      email: hodEmail,
      avatar: `avatar-${(allUsers.length % 7) + 1}`,
      role: 'hod',
      approvalStatus: 'approved',
    };

    const newDepartment: Department = {
      id: nanoid(),
      name: departmentName,
      headId: newHod.id,
    };
    
    newHod.departmentId = newDepartment.id;

    const updatedUsers = [...allUsers, newHod];
    updateUserInStorage(updatedUsers);

    const updatedDepartments = [...departments, newDepartment];
    updateDepartmentsInStorage(updatedDepartments);
  };
  
  const adminUpdateDepartmentAndHod = (departmentId: string, departmentName: string, hodName: string, hodEmail: string) => {
    const updatedDepartments = [...departments];
    const deptIndex = updatedDepartments.findIndex(d => d.id === departmentId);
    if (deptIndex === -1) return;
    const department = updatedDepartments[deptIndex];
    
    const updatedUsers = [...allUsers];
    const currentHeadId = department.headId;

    // 1. Update department name
    department.name = departmentName;

    if (currentHeadId) { // A HOD is currently assigned
        const headUserIndex = updatedUsers.findIndex(u => u.id === currentHeadId);

        if (hodName && hodEmail) { // Admin wants to update the current HOD
            if (headUserIndex !== -1) {
                updatedUsers[headUserIndex] = { ...updatedUsers[headUserIndex], name: hodName, email: hodEmail };
                
                // also update current user if they are the one being edited
                if (user?.id === currentHeadId) {
                    setUser(currentUser => ({...currentUser!, name: hodName, email: hodEmail}));
                }
            }
        } else { // Admin cleared the fields, so un-assign
            department.headId = '';
        }
    } else if (hodName && hodEmail) { // No HOD assigned, but admin provided details
        // Create a new user and assign them as HOD
        const newHod: User = {
          id: nanoid(),
          name: hodName,
          email: hodEmail,
          avatar: `avatar-${(updatedUsers.length % 7) + 1}`,
          role: 'hod',
          approvalStatus: 'approved',
          departmentId: departmentId,
        };
        updatedUsers.push(newHod);
        department.headId = newHod.id;
    }

    updateDepartmentsInStorage(updatedDepartments);
    updateUserInStorage(updatedUsers);
  };

  return (
    <AuthContext.Provider value={{ user, allUsers, complaints, departments, isAuthLoaded, login, logout, signup, updateUser, addComplaint, updateComplaint, deleteComplaint, addDepartment, updateDepartment, deleteDepartment, approveHodRequest, rejectHodRequest, adminAddDepartment, adminUpdateDepartmentAndHod, deleteUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function Providers({ children }: { children: React.Node }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <AuthProvider>
        {children}
        <Toaster />
      </AuthProvider>
    </ThemeProvider>
  );
}
