
"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/lib/auth";
import { Users, Building, Megaphone, CheckCircle } from "lucide-react";
import Link from 'next/link';
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const StatCard = ({ title, value, icon: Icon, description }: { title: string; value: string | number; icon: React.ElementType, description: string }) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      <Icon className="h-4 w-4 text-muted-foreground" />
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{value}</div>
      <p className="text-xs text-muted-foreground">{description}</p>
    </CardContent>
  </Card>
);

const StatCardSkeleton = () => (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <Skeleton className="h-5 w-2/4" />
            <Skeleton className="h-4 w-4" />
        </CardHeader>
        <CardContent>
            <Skeleton className="h-8 w-1/4 mb-2" />
            <Skeleton className="h-4 w-full" />
        </CardContent>
    </Card>
);


export default function AdminDashboard() {
  const { allUsers, departments, complaints, isAuthLoaded } = useAuth();

  if (!isAuthLoaded) {
      return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
                <p className="text-muted-foreground">
                System-wide management and overview.
                </p>
            </div>
            
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCardSkeleton />
                <StatCardSkeleton />
                <StatCardSkeleton />
                <StatCardSkeleton />
            </div>
            
            <Card>
                <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Perform common administrative tasks.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-4">
                <Button disabled>Manage Departments</Button>
                <Button variant="outline" disabled>Manage Users (coming soon)</Button>
                </CardContent>
            </Card>
        </div>
      )
  }

  const totalUsers = allUsers.length;
  const totalDepartments = departments.length;
  const totalComplaints = complaints.length;
  const resolvedComplaints = complaints.filter(c => c.status === 'resolved').length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          System-wide management and overview.
        </p>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Users" value={totalUsers} icon={Users} description="All users across all roles" />
        <StatCard title="Total Departments" value={totalDepartments} icon={Building} description="Registered government departments"/>
        <StatCard title="Total Complaints" value={totalComplaints} icon={Megaphone} description="Complaints filed by citizens"/>
        <StatCard title="Resolved Complaints" value={resolvedComplaints} icon={CheckCircle} description="Successfully resolved issues"/>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Perform common administrative tasks.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4">
          <Button asChild>
            <Link href="/dashboard/admin/departments">Manage Departments</Link>
          </Button>
          <Button variant="outline" disabled>Manage Users (coming soon)</Button>
        </CardContent>
      </Card>
    </div>
  );
}
