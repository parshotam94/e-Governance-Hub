"use client";

import { useAuth } from "@/lib/auth";
import { complaints, users as initialUsers, departments } from "@/lib/data";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users as UsersIcon, Building, Megaphone, CheckCircle, UserPlus, AlertCircle } from "lucide-react";
import ComplaintsHeatmap from "@/components/dashboard/department/complaints-heatmap";
import EmployeePerformanceChart from "@/components/dashboard/department/employee-performance-chart";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import type { User } from "@/lib/data";

const StatCard = ({ title, value, icon: Icon }: { title: string; value: string | number; icon: React.ElementType }) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      <Icon className="h-4 w-4 text-muted-foreground" />
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{value}</div>
    </CardContent>
  </Card>
);

export default function DepartmentDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [users, setUsers] = useState<User[]>(initialUsers);

  if (!user || !user.departmentId) return null;

  const department = departments.find(d => d.id === user.departmentId);
  const departmentComplaints = complaints.filter(c => c.departmentId === user.departmentId);
  const departmentEmployees = users.filter(u => u.departmentId === user.departmentId && u.role === 'employee');
  const pendingEmployees = departmentEmployees.filter(u => u.approvalStatus === 'pending');

  const resolvedComplaints = departmentComplaints.filter(c => c.status === 'resolved').length;
  const isHod = user.role === 'hod';

  const handleApproval = (employeeId: string, status: 'approved' | 'rejected') => {
    setUsers(currentUsers =>
      currentUsers.map(u =>
        u.id === employeeId ? { ...u, approvalStatus: status } : u
      )
    );
    const employee = users.find(u => u.id === employeeId);
    toast({
      title: `Request ${status}`,
      description: `Employee ${employee?.name} has been ${status}.`,
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{department?.name} Dashboard</h1>
        <p className="text-muted-foreground">
          Overview and management of departmental activities.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Complaints" value={departmentComplaints.length} icon={Megaphone} />
        <StatCard title="Resolved" value={resolvedComplaints} icon={CheckCircle} />
        <StatCard title="Employees" value={departmentEmployees.filter(u => u.approvalStatus === 'approved').length} icon={UsersIcon} />
        {isHod && <StatCard title="Pending Approvals" value={pendingEmployees.length} icon={UserPlus} />}
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="complaints">All Complaints</TabsTrigger>
          {isHod && <TabsTrigger value="employees">Employee Management</TabsTrigger>}
        </TabsList>
        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-4">
              <CardHeader>
                <CardTitle>Complaint Hotspots</CardTitle>
                <CardDescription>Number of complaints by locality.</CardDescription>
              </CardHeader>
              <CardContent className="pl-2">
                <ComplaintsHeatmap data={departmentComplaints} />
              </CardContent>
            </Card>
            <Card className="col-span-4 lg:col-span-3">
              <CardHeader>
                <CardTitle>Employee Performance</CardTitle>
                <CardDescription>Number of complaints resolved by each employee.</CardDescription>
              </CardHeader>
              <CardContent>
                 <EmployeePerformanceChart complaints={departmentComplaints} employees={departmentEmployees.filter(e => e.approvalStatus === 'approved')} />
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        <TabsContent value="complaints">
            <Card>
                <CardHeader>
                    <CardTitle>All Department Complaints</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Title</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Assigned To</TableHead>
                                <TableHead>Reported</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {departmentComplaints.map(c => {
                                const assignedEmployee = users.find(u => u.id === c.assignedTo);
                                return (
                                    <TableRow key={c.id}>
                                        <TableCell className="font-medium">{c.title}</TableCell>
                                        <TableCell><Badge variant={c.status === 'resolved' ? 'default' : 'secondary'}>{c.status.replace('_', ' ')}</Badge></TableCell>
                                        <TableCell>{assignedEmployee?.name || 'Unassigned'}</TableCell>
                                        <TableCell>{formatDistanceToNow(c.createdAt, { addSuffix: true })}</TableCell>
                                        <TableCell>
                                            <Button variant="outline" size="sm" disabled={!isHod || c.assignedTo}>Assign</Button>
                                        </TableCell>
                                    </TableRow>
                                )
                            })}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </TabsContent>
        {isHod && (
          <TabsContent value="employees">
             <Card>
                <CardHeader>
                    <CardTitle>Pending Employee Approvals</CardTitle>
                </CardHeader>
                <CardContent>
                {pendingEmployees.length > 0 ? (
                    <Table>
                        <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
                        <TableBody>
                            {pendingEmployees.map(e => (
                                <TableRow key={e.id}>
                                    <TableCell>{e.name}</TableCell>
                                    <TableCell>{e.email}</TableCell>
                                    <TableCell className="space-x-2">
                                        <Button size="sm" onClick={() => handleApproval(e.id, 'approved')}>Approve</Button>
                                        <Button size="sm" variant="destructive" onClick={() => handleApproval(e.id, 'rejected')}>Reject</Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                    ) : (
                    <div className="text-center text-muted-foreground p-8">
                        <AlertCircle className="mx-auto h-8 w-8" />
                        <p className="mt-2">No pending employee requests.</p>
                    </div>
                )}
                </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
