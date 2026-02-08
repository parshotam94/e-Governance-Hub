
"use client";

import { useAuth } from "@/lib/auth";
import type { Complaint } from "@/lib/data";
import NewComplaintForm from "@/components/dashboard/citizen/new-complaint-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  FilePlus2,
  MapPin,
  Clock,
  Trash2,
  Pencil,
  AlertCircle,
} from "lucide-react";
import Image from "next/image";
import { getPlaceholderImage } from "@/lib/placeholder-images";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";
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
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

const statusConfig = {
  submitted: { label: "Submitted", color: "bg-blue-500", textColor: "text-white" },
  in_progress: { label: "In Progress", color: "bg-yellow-500", textColor: "text-white" },
  resolved: { label: "Resolved", color: "bg-green-500", textColor: "text-white" },
  rejected: { label: "Rejected", color: "bg-red-500", textColor: "text-white" },
};

function ComplaintCard({ complaint }: { complaint: Complaint }) {
  const { deleteComplaint } = useAuth();
  const { toast } = useToast();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);

  const { label, color, textColor } = statusConfig[complaint.status] || statusConfig.submitted;
  const isEditable = complaint.status === 'submitted';
  
  const imgSrc = complaint.imageUrl
    ? complaint.imageUrl.startsWith('data:')
      ? complaint.imageUrl
      : getPlaceholderImage(complaint.imageUrl)
    : null;
    
  const handleDelete = () => {
    deleteComplaint(complaint.id);
    toast({
        variant: "destructive",
        title: "Complaint Deleted",
        description: "Your complaint has been removed."
    });
    setShowDeleteDialog(false);
  };

  return (
    <>
      <Card className="overflow-hidden shadow-md transition-shadow hover:shadow-lg">
        {imgSrc && (
          <div className="relative h-48 w-full">
            <Image
              src={imgSrc}
              alt={complaint.title}
              fill
              className="object-cover"
              data-ai-hint="issue image"
            />
          </div>
        )}
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">{complaint.title}</CardTitle>
            <Badge className={`${color} ${textColor}`}>{label}</Badge>
          </div>
          <CardDescription className="flex items-center gap-2 pt-2 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>
              Reported {formatDistanceToNow(complaint.createdAt, { addSuffix: true })}
            </span>
            <span>&bull;</span>
            <span>#{complaint.token}</span>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">{complaint.description}</p>
          <div className="mt-4 flex items-center gap-2 text-sm">
            <MapPin className="h-4 w-4 text-primary" />
            <span>
              {complaint.location.geocoded?.address ||
                (complaint.location.type === "address"
                  ? complaint.location.value
                  : `Coords: ${(complaint.location.value as { lat: number; lng: number }).lat.toFixed(4)}, ${(complaint.location.value as { lat: number; lng: number }).lng.toFixed(4)}`)}
            </span>
          </div>
        </CardContent>
        <CardFooter className="flex justify-end gap-2 bg-muted/50 p-3">
          <Button variant="outline" size="sm" disabled={!isEditable} onClick={() => setShowEditDialog(true)}>
            <Pencil className="mr-2 h-4 w-4" /> Edit
          </Button>
          <Button variant="destructive" size="sm" onClick={() => setShowDeleteDialog(true)}>
            <Trash2 className="mr-2 h-4 w-4" /> Delete
          </Button>
        </CardFooter>
      </Card>
      
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Edit Complaint</DialogTitle>
            </DialogHeader>
            <div className="pt-4">
                 <NewComplaintForm 
                    complaintToEdit={complaint} 
                    onFormSubmit={() => setShowEditDialog(false)} 
                 />
            </div>
        </DialogContent>
      </Dialog>
      
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your
              complaint from the system.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export default function CitizenDashboard() {
  const { user, complaints, isAuthLoaded } = useAuth();
  
  if (!isAuthLoaded) {
      return (
        <div className="space-y-8">
            <div>
                <Skeleton className="h-9 w-64" />
                <Skeleton className="h-5 w-80 mt-2" />
            </div>
             <Separator />

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                <div className="lg:col-span-1 space-y-4">
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-[500px] w-full" />
                </div>
                <div className="lg:col-span-2 space-y-4">
                    <Skeleton className="h-8 w-40" />
                    <Skeleton className="h-64 w-full" />
                    <Skeleton className="h-64 w-full" />
                </div>
            </div>
        </div>
      )
  }

  const userComplaints = complaints.filter((c) => c.citizenId === user?.id);

  if (!user) return null;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Welcome, {user.name}!
        </h1>
        <p className="text-muted-foreground">
          Report civic issues and track their resolution.
        </p>
      </div>

      <Separator />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <h2 className="mb-4 flex items-center gap-2 text-2xl font-semibold">
            <FilePlus2 className="h-6 w-6 text-primary" />
            New Complaint
          </h2>
          <NewComplaintForm />
        </div>
        <div className="lg:col-span-2">
          <h2 className="mb-4 text-2xl font-semibold">My Reports</h2>
          {userComplaints.length > 0 ? (
            <div className="space-y-6">
              {userComplaints.slice().sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).map((complaint) => (
                <ComplaintCard key={complaint.id} complaint={complaint} />
              ))}
            </div>
          ) : (
            <Card className="flex flex-col items-center justify-center border-dashed p-12 text-center">
              <AlertCircle className="h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-xl font-semibold">No complaints filed</h3>
              <p className="mt-1 text-muted-foreground">
                Use the form on the left to report your first issue.
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
