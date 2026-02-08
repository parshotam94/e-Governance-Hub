
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import Image from "next/image";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

// New imports for cropper
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import ReactCrop, {
  centerCrop,
  makeAspectCrop,
  type Crop,
} from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";


const formSchema = z.object({
  name: z.string().min(2, "Name is too short."),
  email: z.string().email(),
  avatar: z.string().nonempty("Please select a profile picture."),
  // This password is a mock check to authorize any change
  currentPassword: z.string().min(1, "Current password is required to save changes."),
});

const avatarPlaceholders = PlaceHolderImages.filter(p => p.id.startsWith('avatar-'));

// Helper function to get cropped image data URL
function getCroppedImg(
  image: HTMLImageElement,
  crop: Crop
): Promise<string> {
  const canvas = document.createElement("canvas");
  const scaleX = image.naturalWidth / image.width;
  const scaleY = image.naturalHeight / image.height;
  
  const targetWidth = crop.width * scaleX;
  const targetHeight = crop.height * scaleY;

  canvas.width = targetWidth;
  canvas.height = targetHeight;
  
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    return Promise.reject("Could not get canvas context");
  }

  ctx.drawImage(
    image,
    crop.x * scaleX,
    crop.y * scaleY,
    targetWidth,
    targetHeight,
    0,
    0,
    targetWidth,
    targetHeight
  );

  return new Promise((resolve) => {
    resolve(canvas.toDataURL("image/jpeg"));
  });
}


export default function SettingsPage() {
  const { user, updateUser, isAuthLoaded } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  
  // Cropping state
  const [imgSrc, setImgSrc] = useState("");
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<Crop>();
  const [openCropDialog, setOpenCropDialog] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      avatar: user?.avatar || "",
      currentPassword: "",
    },
  });

  useEffect(() => {
    if (user) {
      form.reset({
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        currentPassword: "",
      });
    }
  }, [user, form]);
  
  const isEmailChanged = user ? form.watch('email') !== user.email : false;
  const currentAvatar = form.watch('avatar');

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) return;
    setIsLoading(true);

    const updates: Partial<User> = {};
    if (values.name !== user.name) updates.name = values.name;
    if (values.email !== user.email) updates.email = values.email;
    if (values.avatar !== user.avatar) updates.avatar = values.avatar;

    // Simulate API delay
    setTimeout(() => {
      if (Object.keys(updates).length > 0) {
        updateUser(user.id, updates);
        toast({
          title: "Settings Updated",
          description: "Your profile information has been saved.",
        });
      } else {
        toast({
          title: "No Changes",
          description: "You haven't made any changes to your profile.",
        });
      }
      setIsLoading(false);
      form.setValue("currentPassword", "");
    }, 1000);
  }
  
  function onSelectFile(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files.length > 0) {
      setCrop(undefined); // Makes crop preview update between images
      const reader = new FileReader();
      reader.addEventListener("load", () =>
        setImgSrc(reader.result?.toString() || "")
      );
      reader.readAsDataURL(e.target.files[0]);
      setOpenCropDialog(true);
      if(e.target) e.target.value = ""; // Allows re-uploading the same file
    }
  }

  function onImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    const { width, height } = e.currentTarget;
    const crop = centerCrop(
      makeAspectCrop(
        {
          unit: "%",
          width: 90,
        },
        1, // aspect ratio 1:1
        width,
        height
      ),
      width,
      height
    );
    setCrop(crop);
    setCompletedCrop(crop);
  }
  
  async function handleSaveCrop() {
    if (completedCrop?.width && completedCrop?.height && imgRef.current) {
        try {
            const dataUrl = await getCroppedImg(imgRef.current, completedCrop);
            form.setValue('avatar', dataUrl, { shouldDirty: true });
            setOpenCropDialog(false);
        } catch (e) {
            console.error(e);
            toast({
                variant: 'destructive',
                title: 'Could not crop image',
                description: 'An error occurred while cropping the image.'
            })
        }
    } else {
         toast({
            variant: 'destructive',
            title: 'Invalid Crop',
            description: 'Please select an area to crop.'
        })
    }
  }

  if (!isAuthLoaded) {
      return (
         <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
                <p className="text-muted-foreground">Manage your account settings and preferences.</p>
            </div>
            <Card className="max-w-2xl">
                <CardHeader>
                    <CardTitle>Profile Information</CardTitle>
                    <CardDescription>Update your profile. A mock password is required to save any changes.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                    <Skeleton className="h-20 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-32" />
                </CardContent>
            </Card>
         </div>
      )
  }

  return (
    <>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">Manage your account settings and preferences.</p>
        </div>

        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
            <CardDescription>Update your profile. A mock password is required to save any changes.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <FormItem>
                  <FormLabel>Profile Picture</FormLabel>
                  <div className="flex flex-wrap items-center gap-4">
                      {avatarPlaceholders.map(avatar => (
                           <button type="button" key={avatar.id} onClick={() => form.setValue('avatar', avatar.id)} className="rounded-full transition-all hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
                              <Image 
                                src={avatar.imageUrl} 
                                alt={avatar.description}
                                width={80}
                                height={80}
                                className={`rounded-full border-4 ${currentAvatar === avatar.id ? 'border-primary ring-2 ring-primary/50' : 'border-transparent'}`}
                              />
                           </button>
                      ))}
                      {currentAvatar && currentAvatar.startsWith('data:image/') && (
                           <Image 
                              src={currentAvatar} 
                              alt="Custom Avatar"
                              width={80}
                              height={80}
                              className="rounded-full border-4 border-primary ring-2 ring-primary/50"
                           />
                      )}

                      <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>Upload Custom</Button>
                      <Input type="file" accept="image/*" ref={fileInputRef} onChange={onSelectFile} className="hidden" />
                  </div>
                   <FormMessage>{form.formState.errors.avatar?.message}</FormMessage>
                </FormItem>
              
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input {...field} disabled={isLoading} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl>
                        <Input {...field} disabled={isLoading} />
                      </FormControl>
                       {isEmailChanged && (
                          <FormDescription className="font-medium text-amber-600">
                            Email change requires re-authentication in a real app. For this demo, providing the mock password is sufficient.
                          </FormDescription>
                       )}
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <div className="space-y-2">
                    <Label htmlFor="userId">Your Unique ID (read-only)</Label>
                    <Input id="userId" value={user?.id} disabled />
                </div>
                
                <FormField
                    control={form.control}
                    name="currentPassword"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Confirm with Password</FormLabel>
                        <FormControl>
                        <Input type="password" {...field} placeholder="Enter any value to confirm" disabled={isLoading} />
                        </FormControl>
                        <FormDescription>
                        Enter your password to confirm changes. Any non-empty value works for this demo.
                        </FormDescription>
                        <FormMessage />
                    </FormItem>
                    )}
                />

                <Button type="submit" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save Changes
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>

      <Dialog open={openCropDialog} onOpenChange={setOpenCropDialog}>
        <DialogContent className="sm:max-w-md">
            <DialogHeader>
                <DialogTitle>Crop your new profile picture</DialogTitle>
            </DialogHeader>
            {imgSrc && (
                <div className="flex justify-center">
                    <ReactCrop
                        crop={crop}
                        onChange={c => setCrop(c)}
                        onComplete={c => setCompletedCrop(c)}
                        aspect={1}
                        circularCrop
                    >
                        <Image
                            ref={imgRef}
                            alt="Crop me"
                            src={imgSrc}
                            onLoad={onImageLoad}
                            width={400}
                            height={400}
                            style={{ maxHeight: '70vh', objectFit: 'contain' }}
                        />
                    </ReactCrop>
                </div>
            )}
            <DialogFooter>
                <Button variant="secondary" onClick={() => setOpenCropDialog(false)}>Cancel</Button>
                <Button onClick={handleSaveCrop}>Save Picture</Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
