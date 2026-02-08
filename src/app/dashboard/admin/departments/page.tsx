"use client";

import { useState } from "react";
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
import { MoreHorizontal, PlusCircle } from "lucide-react";
import { departments as initialDepartments } from "@/lib/data";
import type { Department, User } from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";


function DepartmentDialog({ department, onSave, allUsers }: { department?: Department, onSave: (data: any) => void, allUsers: User[] }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(department?.name || "");
  const [headId, setHeadId] = useState(department?.headId || "");

  const handleSubmit = () => {
    onSave({ id: department?.id, name, headId });
    setOpen(false);
  };
  
  const possibleHeads = allUsers.filter(u => u.role === 'hod' || u.role === 'admin');

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {department ? <div className="cursor-pointer">Edit</div> : <Button size="sm"><PlusCircle className="mr-2 h-4 w-4" /> Add Department</Button>}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{department ? 'Edit' : 'Add'} Department</DialogTitle>
          <DialogDescription>
            {department ? 'Update the details for this department.' : 'Create a new department and assign a head.'}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">Name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="head" className="text-right">Head</Label>
             <Select onValueChange={setHeadId} value={headId}>
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select a head" />
                </SelectTrigger>
                <SelectContent>
                  {possibleHeads.map(user => (
                    <SelectItem key={user.id} value={user.id}>{user.name}</SelectItem>
                  ))}
                  <SelectItem value=""><em>Unassigned</em></SelectItem>
                </SelectContent>
              </Select>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSubmit}>Save changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


export default function DepartmentsPage() {
  const { toast } = useToast();
  const { allUsers } = useAuth();
  const [departments, setDepartments] = useState<Department[]>(initialDepartments);

  const handleSave = (data: Partial<Department> & { id?: string }) => {
    if (data.id) {
      // Edit
      setDepartments(deps => deps.map(d => d.id === data.id ? { ...d, ...data } as Department : d));
      toast({ title: "Department Updated", description: `The ${data.name} department has been updated.` });
    } else {
      // Add
      const newDepartment = { ...data, id: `dept-${Date.now()}` } as Department;
      setDepartments(deps => [...deps, newDepartment]);
      toast({ title: "Department Added", description: `The ${data.name} department has been created.` });
    }
  };

  const handleDelete = (id: string) => {
    setDepartments(deps => deps.filter(d => d.id !== id));
    toast({ variant: "destructive", title: "Department Deleted", description: "The department has been removed." });
  };


  return (
    <div className="space-y-8">
       <div>
        <h1 className="text-3xl font-bold tracking-tight">Departments</h1>
        <p className="text-muted-foreground">
          Manage all government departments in the system.
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>Department List</CardTitle>
                <CardDescription>View, edit, and create departments.</CardDescription>
            </div>
            <DepartmentDialog onSave={handleSave} allUsers={allUsers} />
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
                          <DropdownMenuItem asChild>
                            <DepartmentDialog department={department} onSave={handleSave} allUsers={allUsers}/>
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
    </div>
  );
}
