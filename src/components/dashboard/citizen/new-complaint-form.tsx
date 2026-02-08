
"use client";

import { useEffect, useState } from "react";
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
import type { Complaint } from "@/lib/data";
import { reverseGeocode } from "@/ai/flows/reverse-geocode-flow";

const formSchema = z.object({
  title: z.string().min(10, "Title must be at least 10 characters."),
  description: z.string().min(20, "Description must be at least 20 characters."),
  departmentId: z.string({ required_error: "Please select a department." }),
  image: z.any().optional(),
  useCurrentLocation: z.boolean().default(false),
  address: z.string().optional(),
  location: z.object({ lat: z.number(), lng: z.number() }).optional(),
  geocodedAddress: z.any().optional(),
}).refine(data => {
    return data.useCurrentLocation || (data.address && data.address.length > 0);
}, {
    message: "Either use current location or provide a manual address.",
    path: ["address"],
});

export default function NewComplaintForm({ complaintToEdit, onFormSubmit }: { complaintToEdit?: Complaint, onFormSubmit?: () => void }) {
  const { toast } = useToast();
  const { addComplaint, updateComplaint, departments } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [isGeocoding, setIsGeocoding] = useState(false);
  
  const isEditMode = !!complaintToEdit;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      useCurrentLocation: false,
    },
  });
  
  useEffect(() => {
    if (isEditMode && complaintToEdit) {
      form.reset({
        title: complaintToEdit.title,
        description: complaintToEdit.description,
        departmentId: complaintToEdit.departmentId,
        useCurrentLocation: complaintToEdit.location.type === 'coords',
        address: complaintToEdit.location.type === 'address' ? complaintToEdit.location.value as string : '',
        location: complaintToEdit.location.type === 'coords' ? complaintToEdit.location.value as { lat: number, lng: number } : undefined,
        geocodedAddress: complaintToEdit.location.geocoded,
      });
    }
  }, [isEditMode, complaintToEdit, form]);

  const useCurrentLocation = form.watch("useCurrentLocation");
  const geocodedAddress = form.watch("geocodedAddress");


  const handleCaptureLocation = () => {
    setIsLocating(true);
    setIsGeocoding(false);
    form.setValue("geocodedAddress", undefined);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        form.setValue("location", coords);
        setIsLocating(false);
        toast({
          title: "Location Captured",
          description: `Coordinates: ${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`,
        });

        // Now, perform reverse geocoding
        setIsGeocoding(true);
        try {
          const geocoded = await reverseGeocode(coords);
          form.setValue("geocodedAddress", geocoded);
          toast({
            title: "Address Found",
            description: geocoded.address,
          });
        } catch (error) {
          console.error("Reverse geocoding failed", error);
          toast({
            variant: "destructive",
            title: "Geocoding Error",
            description: "Could not convert coordinates to an address. You can still submit with coordinates.",
          });
        } finally {
          setIsGeocoding(false);
        }
      },
      (error) => {
        toast({
          variant: "destructive",
          title: "Location Error",
          description: "Could not get your location. Please check browser permissions.",
        });
        form.setValue("useCurrentLocation", false);
        setIsLocating(false);
        setIsGeocoding(false);
      }
    );
  };
  
  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);

    let imageUrl = complaintToEdit?.imageUrl || '';
    const file = values.image?.[0];

    if (file) {
      try {
        imageUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(file);
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = error => reject(error);
        });
      } catch (error) {
        toast({ variant: "destructive", title: "Image Upload Failed", description: "Could not read the selected image file."});
        setIsLoading(false);
        return;
      }
    }

    const complaintData = {
        title: values.title,
        description: values.description,
        departmentId: values.departmentId,
        imageUrl: imageUrl,
        location: values.useCurrentLocation && values.location 
            ? { type: 'coords' as const, value: values.location, geocoded: values.geocodedAddress }
            : { type: 'address' as const, value: values.address! },
    };

    if (isEditMode && complaintToEdit) {
      updateComplaint(complaintToEdit.id, complaintData);
      toast({
        title: "Complaint Updated!",
        description: "Your report has been successfully updated.",
      });
    } else {
      addComplaint(complaintData as NewComplaintData);
      toast({
        title: "Complaint Submitted!",
        description: "Your report has been sent to the relevant department.",
      });
      form.reset();
    }
    
    setIsLoading(false);
    onFormSubmit?.();
  }
  
  const Wrapper = isEditMode ? 'div' : Card;
  const ContentWrapper = isEditMode ? 'div' : CardContent;
  const FooterWrapper = isEditMode ? 'div' : CardFooter;


  return (
    <Wrapper className={isEditMode ? '' : 'shadow-md'}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <ContentWrapper className={isEditMode ? '' : 'pt-6 space-y-6'}>
            <div className="space-y-6">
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
                    <Select onValueChange={field.onChange} value={field.value}>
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
                render={({ field: { onChange, value, ...rest } }) => (
                  <FormItem>
                    <FormLabel>Upload New Image</FormLabel>
                    <FormControl>
                      <Input type="file" accept="image/*" onChange={(e) => onChange(e.target.files)} {...rest} />
                    </FormControl>
                    <FormDescription>{isEditMode ? "Upload a new image to replace the existing one." : "Capture or upload an image of the issue."}</FormDescription>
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
              {isGeocoding && (
                  <div className="flex items-center text-sm text-muted-foreground">
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Finding address from coordinates...
                  </div>
              )}
              {geocodedAddress && !isGeocoding && (
                  <div className="p-4 bg-muted rounded-md text-sm">
                      <p className="font-medium">Detected Location:</p>
                      <p className="text-muted-foreground">{geocodedAddress.address}</p>
                  </div>
              )}
            </div>
          </ContentWrapper>
          <FooterWrapper className={isEditMode ? 'pt-4' : ''}>
            <Button type="submit" className="w-full" disabled={isLoading || isLocating || isGeocoding}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {isLoading ? (isEditMode ? "Saving..." : "Submitting...") : (isEditMode ? "Save Changes" : "Submit Complaint")}
            </Button>
          </FooterWrapper>
        </form>
      </Form>
    </Wrapper>
  );
}
