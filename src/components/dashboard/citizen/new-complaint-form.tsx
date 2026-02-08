"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { departments } from "@/lib/data";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import type { NewComplaintData } from "@/lib/auth-context";

const formSchema = z.object({
  title: z.string().min(10, "Title must be at least 10 characters."),
  description: z.string().min(20, "Description must be at least 20 characters."),
  departmentId: z.string({ required_error: "Please select a department." }),
  image: z.any().optional(),
  useCurrentLocation: z.boolean().default(false),
  address: z.string().optional(),
  location: z.object({ lat: z.number(), lng: z.number() }).optional(),
}).refine(data => {
    return data.useCurrentLocation || (data.address && data.address.length > 0);
}, {
    message: "Either use current location or provide a manual address.",
    path: ["address"],
});

export default function NewComplaintForm() {
  const { toast } = useToast();
  const { addComplaint } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      useCurrentLocation: false,
    },
  });

  const useCurrentLocation = form.watch("useCurrentLocation");

  const handleCaptureLocation = () => {
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        form.setValue("location", coords);
        toast({
          title: "Location Captured",
          description: `Coordinates: ${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`,
        });
        setIsLocating(false);
      },
      (error) => {
        toast({
          variant: "destructive",
          title: "Location Error",
          description: "Could not get your location. Please check browser permissions.",
        });
        form.setValue("useCurrentLocation", false);
        setIsLocating(false);
      }
    );
  };
  
  function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);

    // In a real app, you would upload the file and get a URL.
    // For this demo, we'll just use a placeholder ID if an image is selected.
    const hasImage = values.image && values.image.length > 0;

    const complaintData: NewComplaintData = {
        title: values.title,
        description: values.description,
        departmentId: values.departmentId,
        imageUrl: hasImage ? 'complaint-pothole' : '', // File upload not implemented, using placeholder
        location: values.useCurrentLocation && values.location 
            ? { type: 'coords', value: values.location }
            : { type: 'address', value: values.address! },
    };

    addComplaint(complaintData);
    
    setTimeout(() => {
      setIsLoading(false);
      toast({
        title: "Complaint Submitted!",
        description: "Your report has been sent to the relevant department.",
      });
      form.reset();
    }, 500);
  }

  return (
    <Card className="shadow-md">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-6 pt-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title of Issue</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Leaky Pipe on Main Street" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Detailed Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Provide details about the issue in any language..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="departmentId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Relevant Department</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a department" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {departments.map(dept => (
                        <SelectItem key={dept.id} value={dept.id}>{dept.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="image"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Upload Image</FormLabel>
                  <FormControl>
                    <Input type="file" accept="image/*" onChange={(e) => field.onChange(e.target.files)} />
                  </FormControl>
                  <FormDescription>Capture or upload an image of the issue.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="useCurrentLocation"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel>Use Current Location</FormLabel>
                    <FormDescription>
                      Allow the browser to get your precise location.
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={(checked) => {
                        field.onChange(checked);
                        if (checked) {
                          handleCaptureLocation();
                        } else {
                          form.setValue("location", undefined);
                        }
                      }}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            {!useCurrentLocation && (
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Manual Address</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Enter Locality/Street, Tehsil/Town, City/District, Pincode..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
             {isLocating && (
                <div className="flex items-center text-sm text-muted-foreground">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Getting your location...
                </div>
            )}
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" disabled={isLoading || isLocating}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {isLoading ? "Submitting..." : "Submit Complaint"}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
