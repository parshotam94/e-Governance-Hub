
export type User = {
  id: string;
  name: string;
  email: string;
  avatar: string; // ID from placeholder-images.json
  role: 'citizen' | 'employee' | 'hod' | 'admin';
  departmentId?: string;
  approvalStatus?: 'pending' | 'approved' | 'rejected';
  requestedDepartmentName?: string;
};

export type Department = {
  id: string;
  name: string;
  headId: string;
};

export type Complaint = {
  id: string;
  token: string;
  citizenId: string;
  title: string;
  description: string;
  location: {
    type: 'coords' | 'address';
    value: { lat: number; lng: number } | string;
    geocoded?: {
        address: string;
        tehsil: string;
        district: string;
        state: string;
    }
  };
  imageUrl: string; // ID from placeholder-images.json
  status: 'submitted' | 'in_progress' | 'resolved' | 'rejected';
  departmentId: string;
  assignedTo?: string[]; // array of employeeIds
  createdAt: Date;
  updatedAt: Date;
};

export const users: User[] = [
  { id: 'user-1', name: 'Admin User', email: 'admin@gov.com', avatar: 'avatar-1', role: 'admin' },
  { id: 'user-2', name: 'Dr. Evelyn Reed', email: 'hod@water.gov.com', avatar: 'avatar-2', role: 'hod', departmentId: 'dept-1', approvalStatus: 'approved' },
  { id: 'user-3', name: 'John Doe', email: 'employee@water.gov.com', avatar: 'avatar-3', role: 'employee', departmentId: 'dept-1', approvalStatus: 'approved' },
  { id: 'user-4', name: 'Jane Smith', email: 'citizen@example.com', avatar: 'avatar-4', role: 'citizen' },
  { id: 'user-5', name: 'Samuel Green', email: 'employee2@water.gov.com', avatar: 'avatar-5', role: 'employee', departmentId: 'dept-1', approvalStatus: 'approved' },
  { id: 'user-6', name: 'Maria Garcia', email: 'hod@roads.gov.com', avatar: 'avatar-6', role: 'hod', departmentId: 'dept-2', approvalStatus: 'approved' },
  { id: 'user-7', name: 'Pending Employee', email: 'pending@example.com', avatar: 'avatar-7', role: 'employee', departmentId: 'dept-2', approvalStatus: 'pending' },
  { id: 'user-8', name: 'Chris Wilson', email: 'chris.w@example.com', avatar: 'avatar-1', role: 'employee', departmentId: 'dept-2', approvalStatus: 'approved' },
  { id: 'user-9', name: 'Patricia Martinez', email: 'pat.m@example.com', avatar: 'avatar-2', role: 'employee', departmentId: 'dept-2', approvalStatus: 'approved' },
];

export const departments: Department[] = [
  { id: 'dept-1', name: 'Water Supply', headId: 'user-2' },
  { id: 'dept-2', name: 'Roads & Infrastructure', headId: 'user-6' },
  { id: 'dept-3', name: 'Waste Management', headId: 'user-1' },
  { id: 'dept-4', name: 'Public Parks', headId: '' }, // Unassigned
];

export const complaints: Complaint[] = [
  {
    id: 'complaint-1',
    token: 'CMPL_2A4B7C',
    citizenId: 'user-4',
    title: 'Leaky Pipe on Main Street',
    description: 'There is a major water pipe leakage near the corner of Main St and 1st Ave. It has been leaking for 3 days.',
    location: { type: 'address', value: 'Main Street, Tehsil City, District Capital' },
    imageUrl: 'complaint-leaky-pipe',
    status: 'in_progress',
    departmentId: 'dept-1',
    assignedTo: ['user-3'],
    createdAt: new Date('2024-07-20T10:00:00Z'),
    updatedAt: new Date('2024-07-21T11:30:00Z'),
  },
  {
    id: 'complaint-2',
    token: 'CMPL_8D9E0F',
    citizenId: 'user-4',
    title: 'Pothole on Oak Avenue',
    description: 'A large and dangerous pothole has formed on Oak Avenue. It needs to be filled urgently.',
    location: { type: 'address', value: 'Oak Avenue, Tehsil Suburb, District Capital' },
    imageUrl: 'complaint-pothole',
    status: 'resolved',
    departmentId: 'dept-2',
    assignedTo: ['user-8', 'user-9'],
    createdAt: new Date('2024-07-18T14:20:00Z'),
    updatedAt: new Date('2024-07-20T09:00:00Z'),
  },
    {
    id: 'complaint-3',
    token: 'CMPL_1G2H3I',
    citizenId: 'user-4',
    title: 'Streetlight not working',
    description: 'The streetlight at the end of Pine Lane has been out for over a week.',
    location: { type: 'address', value: 'Pine Lane, Tehsil Suburb, District Capital' },
    imageUrl: 'complaint-streetlight',
    status: 'submitted',
    departmentId: 'dept-2',
    createdAt: new Date('2024-07-22T08:00:00Z'),
    updatedAt: new Date('2024-07-22T08:00:00Z'),
  },
    {
    id: 'complaint-4',
    token: 'CMPL_J4K5L6',
    citizenId: 'user-4',
    title: 'Garbage overflow',
    description: 'The public dustbin in the park is overflowing for days.',
    location: { type: 'coords', value: { lat: 34.0522, lng: -118.2437 } },
    imageUrl: 'complaint-pothole', // Reusing for demo
    status: 'submitted',
    departmentId: 'dept-3',
    createdAt: new Date('2024-07-23T09:15:00Z'),
    updatedAt: new Date('2024-07-23T09:15:00Z'),
  },
];
