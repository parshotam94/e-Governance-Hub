
"use client";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users as UsersIcon, Building, Megaphone, CheckCircle, UserPlus, AlertCircle, MapPin, Navigation, Pencil, Trash2 } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDistanceToNow } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { AssignDialog } from "@/components/dashboard/department/assign-dialog";
import type { Complaint, User } from "@/lib/data";
import Image from "next/image";
import { getPlaceholderImage } from "@/lib/placeholder-images";
import { Skeleton } from "@/components/ui/skeleton";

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

function ComplaintDetailsDialog({ complaint }: { complaint: Complaint }) {
    const { toast } = useToast();
    const statusConfig = {
      submitted: { label: "Submitted", variant: "outline" },
      in_progress: { label: "In Progress", variant: "secondary" },
      resolved: { label: "Resolved", variant: "default" },
      rejected: { label: "Rejected", variant: "destructive" },
    } as const;
    const { label, variant } = statusConfig[complaint.status] || statusConfig.submitted;

    const handleLocate = () => {
        let query: string | null = null;
        const locationValue = complaint.location.value as any;

        // Prioritize coordinates for accuracy
        if (locationValue?.lat && locationValue?.lng) {
             query = `${locationValue.lat},${locationValue.lng}`;
        } else if (complaint.location.geocoded?.address) {
            query = encodeURIComponent(complaint.location.geocoded.address);
        } else if (typeof complaint.location.value === 'string' && complaint.location.value.length > 0) {
            query = encodeURIComponent(complaint.location.value);
        }

        if (query) {
            const url = `https://www.google.com/maps/search/?api=1&query=${query}`;
            window.open(url, '_blank', 'noopener,noreferrer');
        } else {
             toast({
                variant: "destructive",
                title: "Location Unavailable",
                description: "This complaint does not have enough location data to show on a map.",
             });
        }
    };
    
    const canLocate = !!((complaint.location.value && (typeof complaint.location.value === 'string' && complaint.location.value.length > 0 || (complaint.location.value as any).lat)) || complaint.location.geocoded);


    return (
        <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
                <DialogTitle>{complaint.title}</DialogTitle>
                <DialogDescription>Complaint Token: #{complaint.token}</DialogDescription>
            </DialogHeader>
            <div className="grid gap-6 py-4">
                {complaint.imageUrl && (
                    <div className="relative h-64 w-full rounded-md overflow-hidden border">
                         <Image
                            src={complaint.imageUrl.startsWith('data:') ? complaint.imageUrl : getPlaceholderImage(complaint.imageUrl)}
                            alt={complaint.title}
                            fill
                            className="object-cover"
                            data-ai-hint="issue image"
                        />
                    </div>
                )}
                <div>
                    <h3 className="font-semibold mb-2">Details</h3>
                    <div className="space-y-2 text-sm">
                        <p><Badge variant={variant}>{label}</Badge></p>
                        <p className="text-muted-foreground">{complaint.description}</p>
                    </div>
                </div>
                 <div>
                    <h3 className="font-semibold mb-2">Location</h3>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4 text-primary" />
                        <span>
                            {complaint.location.geocoded?.address ||
                                (complaint.location.type === "address"
                                ? complaint.location.value
                                : `Coords: ${(complaint.location.value as {lat: number, lng: number}).lat.toFixed(4)}, ${(complaint.location.value as {lat: number, lng: number}).lng.toFixed(4)}`)}
                        </span>
                    </div>
                    {complaint.location.geocoded && (
                        <div className="text-xs text-muted-foreground/80 pl-6 mt-1">
                            Tehsil: {complaint.location.geocoded.tehsil}, District: {complaint.location.geocoded.district}, State: {complaint.location.geocoded.state}
                        </div>
                    )}
                </div>
            </div>
            <DialogFooter>
                <Button variant="outline" onClick={handleLocate} disabled={!canLocate}>
                    <Navigation className="mr-2 h-4 w-4" />
                    Locate on Map
                </Button>
            </DialogFooter>
        </DialogContent>
    )
}

export default function DepartmentDashboard() {
  const { user, allUsers, updateUser, deleteUser, complaints, updateComplaint, departments, isAuthLoaded } = useAuth();
  const { toast } = useToast();

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<User | null>(null);
  const [editedName, setEditedName] = useState('');
  const [editedEmail, setEditedEmail] = useState('');

  const handleOpenEditModal = (employee: User) => {
    setSelectedEmployee(employee);
    setEditedName(employee.name);
    setEditedEmail(employee.email);
    setIsEditModalOpen(true);
  };

  const handleOpenDeleteAlert = (employee: User) => {
    setSelectedEmployee(employee);
    setIsDeleteAlertOpen(true);
  };

  const handleSaveChanges = () => {
    if (!selectedEmployee) return;
    if (!editedName || !editedEmail) {
      toast({ variant: 'destructive', title: 'Validation Error', description: 'Name and email cannot be empty.' });
      return;
    }
    updateUser(selectedEmployee.id, { name: editedName, email: editedEmail });
    toast({ title: 'Employee Updated', description: `${editedName}'s details have been updated.` });
    setIsEditModalOpen(false);
    setSelectedEmployee(null);
  };

  const handleDeleteEmployee = () => {
    if (!selectedEmployee) return;
    deleteUser(selectedEmployee.id);
    toast({ variant: 'destructive', title: 'Employee Deleted', description: `${selectedEmployee.name} has been removed from the department.` });
    setIsDeleteAlertOpen(false);
    setSelectedEmployee(null);
  };


  if (!isAuthLoaded) {
    return (
        <div className="space-y-8">
            <Skeleton className="h-9 w-1/2" />
            <Skeleton className="h-5 w-3/4" />
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Skeleton className="h-28 w-full" />
                <Skeleton className="h-28 w-full" />
                <Skeleton className="h-28 w-full" />
                <Skeleton className="h-28 w-full" />
            </div>
            <Skeleton className="h-[400px] w-full" />
        </div>
    )
  }

  if (!user || !user.departmentId) return null;

  const department = departments.find(d => d.id === user.departmentId);
  const departmentComplaints = complaints.filter(c => c.departmentId === user.departmentId);
  const departmentEmployees = allUsers.filter(u => u.departmentId === user.departmentId && u.role === 'employee' && u.approvalStatus === 'approved');
  const pendingEmployees = allUsers.filter(u => u.departmentId === user.departmentId && u.role === 'employee' && u.approvalStatus === 'pending');

  const resolvedComplaints = departmentComplaints.filter(c => c.status === 'resolved').length;
  const isHod = user.role === 'hod';
  
  const myAssignedComplaints = departmentComplaints.filter(c => c.assignedTo?.includes(user.id));

  const handleApproval = (employeeId: string, status: 'approved' | 'rejected') => {
    updateUser(employeeId, { approvalStatus: status });
    const employee = allUsers.find(u => u.id === employeeId);
    toast({
      title: `Request ${status}`,
      description: `Employee ${employee?.name} has been ${status}.`,
    });
  };

  if (!isHod) {
    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">My Assigned Complaints</h1>
                <p className="text-muted-foreground">Manage and update the status of your assigned tasks.</p>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Task List</CardTitle>
                </CardHeader>
                <CardContent>
                    {myAssignedComplaints.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Title</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Reported</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {myAssignedComplaints.map(c => (
                                    <Dialog key={c.id}>
                                        <TableRow>
                                            <TableCell className="font-medium">{c.title}</TableCell>
                                            <TableCell><Badge variant={c.status === 'resolved' ? 'default' : c.status === 'in_progress' ? 'secondary' : 'outline'}>{c.status.replace('_', ' ')}</Badge></TableCell>
                                            <TableCell>{formatDistanceToNow(c.createdAt, { addSuffix: true })}</TableCell>
                                            <TableCell className="space-x-2 text-right">
                                                <DialogTrigger asChild>
                                                    <Button variant="ghost" size="sm">View</Button>
                                                </DialogTrigger>
                                                <Button variant="outline" size="sm" onClick={() => updateComplaint(c.id, { status: 'in_progress' })} disabled={c.status === 'in_progress' || c.status === 'resolved'}>Start Progress</Button>
                                                <Button variant="default" size="sm" onClick={() => updateComplaint(c.id, { status: 'resolved' })} disabled={c.status === 'resolved'}>Mark Resolved</Button>
                                            </TableCell>
                                        </TableRow>
                                        <ComplaintDetailsDialog complaint={c} />
                                    </Dialog>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                         <div className="text-center text-muted-foreground p-8">
                            <AlertCircle className="mx-auto h-8 w-8" />
                            <p className="mt-2">You have no complaints assigned to you.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
  }

  return (
    <>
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
        <StatCard title="Employees" value={departmentEmployees.length} icon={UsersIcon} />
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
                 <EmployeePerformanceChart complaints={departmentComplaints} employees={departmentEmployees} />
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
                                <TableHead>Token</TableHead>
                                <TableHead>Title</TableHead>
                                <TableHead>Location</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Assigned To</TableHead>
                                <TableHead>Reported</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {departmentComplaints.map(c => {
                                const assignedEmployees = allUsers.filter(u => c.assignedTo?.includes(u.id));
                                
                                let locationText: string;
                                if (c.location.geocoded?.address) {
                                    locationText = c.location.geocoded.address;
                                } else if (c.location.type === 'address') {
                                    locationText = c.location.value as string;
                                } else if (c.location.type === 'coords' && typeof c.location.value !== 'string') {
                                    locationText = `Lat: ${c.location.value.lat.toFixed(2)}, Lng: ${c.location.value.lng.toFixed(2)}`;
                                } else {
                                    locationText = 'Unknown Location';
                                }

                                return (
                                    <Dialog key={c.id}>
                                        <TableRow>
                                            <TableCell className="font-mono text-xs">#{c.token}</TableCell>
                                            <TableCell className="font-medium max-w-xs truncate">{c.title}</TableCell>
                                            <TableCell className="max-w-[200px] truncate text-muted-foreground text-xs">{locationText}</TableCell>
                                            <TableCell><Badge variant={c.status === 'resolved' ? 'default' : 'secondary'}>{c.status.replace('_', ' ')}</Badge></TableCell>
                                            <TableCell>
                                                {assignedEmployees.length > 0 
                                                    ? assignedEmployees.map(e => e.name.split(' ')[0]).join(', ') 
                                                    : 'Unassigned'
                                                }
                                            </TableCell>
                                            <TableCell>{formatDistanceToNow(c.createdAt, { addSuffix: true })}</TableCell>
                                            <TableCell className="text-right space-x-2">
                                                <DialogTrigger asChild>
                                                    <Button variant="ghost" size="sm">View</Button>
                                                </DialogTrigger>
                                                <AssignDialog complaint={c} employees={departmentEmployees} />
                                            </TableCell>
                                        </TableRow>
                                        <ComplaintDetailsDialog complaint={c} />
                                    </Dialog>
                                )
                            })}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </TabsContent>
        {isHod && (
          <TabsContent value="employees" className="space-y-6">
             <Card>
                <CardHeader>
                    <CardTitle>Pending Employee Approvals</CardTitle>
                </CardHeader>
                <CardContent>
                {pendingEmployees.length > 0 ? (
                    <Table>
                        <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                        <TableBody>
                            {pendingEmployees.map(e => (
                                <TableRow key={e.id}>
                                    <TableCell>{e.name}</TableCell>
                                    <TableCell>{e.email}</TableCell>
                                    <TableCell className="space-x-2 text-right">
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
             <Card>
                <CardHeader>
                    <CardTitle>Manage Employees</CardTitle>
                    <CardDescription>View, edit, or remove employees from your department.</CardDescription>
                </CardHeader>
                <CardContent>
                {departmentEmployees.length > 0 ? (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>ID</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {departmentEmployees.map(e => (
                                <TableRow key={e.id}>
                                    <TableCell className="font-medium">{e.name}</TableCell>
                                    <TableCell>{e.email}</TableCell>
                                    <TableCell className="font-mono text-xs">{e.id}</TableCell>
                                    <TableCell className="space-x-2 text-right">
                                        <Button variant="outline" size="sm" onClick={() => handleOpenEditModal(e)}>
                                            <Pencil className="mr-2 h-3 w-3" /> Edit
                                        </Button>
                                        <Button variant="destructive" size="sm" onClick={() => handleOpenDeleteAlert(e)}>
                                            <Trash2 className="mr-2 h-3 w-3" /> Delete
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                    ) : (
                    <div className="text-center text-muted-foreground p-8">
                        <AlertCircle className="mx-auto h-8 w-8" />
                        <p className="mt-2">No employees found in this department.</p>
                    </div>
                )}
                </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>
    </div>

    <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-md">
            <DialogHeader>
                <DialogTitle>Edit Employee</DialogTitle>
                <DialogDescription>Update the details for {selectedEmployee?.name}.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">Name</Label>
                    <Input id="name" value={editedName} onChange={(e) => setEditedName(e.target.value)} className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="email" className="text-right">Email</Label>
                    <Input id="email" type="email" value={editedEmail} onChange={(e) => setEditedEmail(e.target.value)} className="col-span-3" />
                </div>
            </div>
            <DialogFooter>
                 <Button type="button" variant="secondary" onClick={() => setIsEditModalOpen(false)}>Cancel</Button>
                 <Button type="submit" onClick={handleSaveChanges}>Save Changes</Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>

    <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Are you sure you want to delete this employee?</AlertDialogTitle>
                <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete {selectedEmployee?.name} and unassign them from all complaints.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setSelectedEmployee(null)}>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteEmployee}>Delete</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
    </>
  );
}
