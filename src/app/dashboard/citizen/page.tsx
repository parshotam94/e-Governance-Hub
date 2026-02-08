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

const statusConfig = {
  submitted: { label: "Submitted", color: "bg-blue-500", textColor: "text-white" },
  in_progress: { label: "In Progress", color: "bg-yellow-500", textColor: "text-white" },
  resolved: { label: "Resolved", color: "bg-green-500", textColor: "text-white" },
  rejected: { label: "Rejected", color: "bg-red-500", textColor: "text-white" },
};

function ComplaintCard({ complaint }: { complaint: Complaint }) {
  const { label, color, textColor } = statusConfig[complaint.status] || statusConfig.submitted;
  return (
    <Card className="overflow-hidden shadow-md transition-shadow hover:shadow-lg">
      {complaint.imageUrl && (
        <div className="relative h-48 w-full">
          <Image
            src={getPlaceholderImage(complaint.imageUrl)}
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
            {complaint.location.type === "address"
              ? complaint.location.value
              : `Coords: ${complaint.location.value.lat.toFixed(4)}, ${complaint.location.value.lng.toFixed(4)}`}
          </span>
        </div>
      </CardContent>
      <CardFooter className="flex justify-end gap-2 bg-muted/50 p-3">
        <Button variant="outline" size="sm" disabled>
          <Pencil className="mr-2 h-4 w-4" /> Edit
        </Button>
        <Button variant="destructive" size="sm" disabled>
          <Trash2 className="mr-2 h-4 w-4" /> Delete
        </Button>
      </CardFooter>
    </Card>
  );
}

export default function CitizenDashboard() {
  const { user, complaints } = useAuth();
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
