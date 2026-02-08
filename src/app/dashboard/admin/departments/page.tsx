
"use client";

import { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, PlusCircle, AlertCircle } from "lucide-react";
import type { Department, User } from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { Skeleton } from "@/components/ui/skeleton";


export default function DepartmentsPage() {
  const { toast } = useToast();
  const { allUsers, departments, deleteDepartment, approveHodRequest, rejectHodRequest, adminAddDepartment, adminUpdateDepartmentAndHod, isAuthLoaded } = useAuth();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<Department | undefined>(undefined);

  const [name, setName] = useState("");
  const [hodName, setHodName] = useState("");
  const [hodEmail, setHodEmail] = useState("");

  const pendingHods = allUsers.filter(u => u.role === 'hod' && u.approvalStatus === 'pending');

  useEffect(() => {
    if (isDialogOpen) {
      if (selectedDepartment) {
        const head = allUsers.find(u => u.id === selectedDepartment.headId);
        setName(selectedDepartment.name);
        setHodName(head?.name || '');
        setHodEmail(head?.email || '');
      } else {
        setName("");
        setHodName("");
        setHodEmail("");
      }
    }
  }, [isDialogOpen, selectedDepartment, allUsers]);

  const handleOpenAddDialog = () => {
    setSelectedDepartment(undefined);
    setIsDialogOpen(true);
  };

  const handleOpenEditDialog = (department: Department) => {
    setSelectedDepartment(department);
    setIsDialogOpen(true);
  };

  const handleSave = () => {
    if (selectedDepartment) {
      // Edit mode
       if (!name) {
          toast({ variant: "destructive", title: "Validation Error", description: "Department name cannot be empty." });
          return;
      }
      adminUpdateDepartmentAndHod(selectedDepartment.id, name, hodName, hodEmail);
      toast({ title: "Department Updated", description: `The ${name} department has been updated.` });

    } else {
      // Add mode
      if (!name || !hodName || !hodEmail) {
          toast({ variant: "destructive", title: "Validation Error", description: "All fields are required for new departments." });
          return;
      }
      adminAddDepartment(name, hodName, hodEmail);
      toast({ title: "Department Added", description: `The ${name} department and its HOD have been created.` });
    }
    setIsDialogOpen(false);
  };

  const handleDelete = (id: string) => {
    deleteDepartment(id);
    toast({ variant: "destructive", title: "Department Deleted", description: "The department has been removed." });
  };
  
  const handleHodApproval = (userId: string, name: string) => {
    approveHodRequest(userId);
    toast({ title: "HOD Approved", description: `${name} is now the head of their new department.` });
  };

  const handleHodRejection = (userId: string, name: string) => {
    rejectHodRequest(userId);
    toast({ variant: "destructive", title: "HOD Rejected", description: `The request for ${name} has been rejected.` });
  };

  if (!isAuthLoaded) {
      return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Departments</h1>
                <p className="text-muted-foreground">
                Manage all government departments in the system.
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Pending Department Head Requests</CardTitle>
                    <CardDescription>Approve or reject requests to form new departments.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-24 w-full" />
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>Department List</CardTitle>
                        <CardDescription>View, edit, and create departments.</CardDescription>
                    </div>
                    <Button size="sm" disabled><PlusCircle className="mr-2 h-4 w-4" /> Add Department</Button>
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-40 w-full" />
                </CardContent>
            </Card>
        </div>
      )
  }

  return (
    <div className="space-y-8">
       <div>
        <h1 className="text-3xl font-bold tracking-tight">Departments</h1>
        <p className="text-muted-foreground">
          Manage all government departments in the system.
        </p>
      </div>

       <Card>
        <CardHeader>
          <CardTitle>Pending Department Head Requests</CardTitle>
          <CardDescription>Approve or reject requests to form new departments.</CardDescription>
        </CardHeader>
        <CardContent>
          {pendingHods.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Applicant Name</TableHead>
                  <TableHead>Applicant Email</TableHead>
                  <TableHead>Requested Department</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pendingHods.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell className="font-medium">{user.requestedDepartmentName}</TableCell>
                    <TableCell className="space-x-2 text-right">
                      <Button size="sm" onClick={() => handleHodApproval(user.id, user.name)}>Approve</Button>
                      <Button size="sm" variant="destructive" onClick={() => handleHodRejection(user.id, user.name)}>Reject</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center text-muted-foreground p-8">
              <AlertCircle className="mx-auto h-8 w-8" />
              <p className="mt-2">No pending HOD requests.</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>Department List</CardTitle>
                <CardDescription>View, edit, and create departments.</CardDescription>
            </div>
            <Button size="sm" onClick={handleOpenAddDialog}><PlusCircle className="mr-2 h-4 w-4" /> Add Department</Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Department Name</TableHead>
                <TableHead>Department Head</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {departments.map((department) => {
                const head = allUsers.find(u => u.id === department.headId);
                return (
                  <TableRow key={department.id}>
                    <TableCell className="font-medium">{department.name}</TableCell>
                    <TableCell>{head?.name || 'Unassigned'}</TableCell>
                    <TableCell>
                      <Badge variant={head ? 'default' : 'secondary'}>
                        {head ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button aria-haspopup="true" size="icon" variant="ghost">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Toggle menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => handleOpenEditDialog(department)}>
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDelete(department.id)} className="text-destructive">Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

       <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{selectedDepartment ? 'Edit' : 'Add'} Department</DialogTitle>
            <DialogDescription>
              {selectedDepartment ? 'Update the details for this department and its HOD.' : 'Create a new department and a new HOD account for it.'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">Department Name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="col-span-3" />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="hodName" className="text-right">HOD Name</Label>
              <Input id="hodName" value={hodName} onChange={(e) => setHodName(e.target.value)} className="col-span-3" placeholder="e.g. John Doe" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="hodEmail" className="text-right">HOD Email</Label>
              <Input id="hodEmail" type="email" value={hodEmail} onChange={(e) => setHodEmail(e.target.value)} className="col-span-3" placeholder="e.g. hod@newdept.com" />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleSave}>Save changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
