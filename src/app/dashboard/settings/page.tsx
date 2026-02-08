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
import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import Image from "next/image";
import { Label } from "@/components/ui/label";

const formSchema = z.object({
  name: z.string().min(2, "Name is too short."),
  email: z.string().email(),
  avatar: z.string().nonempty("Please select a profile picture."),
  // This password is a mock check to authorize any change
  currentPassword: z.string().min(1, "Current password is required to save changes."),
});

const avatarPlaceholders = PlaceHolderImages.filter(p => p.id.startsWith('avatar-'));

export default function SettingsPage() {
  const { user, updateUser } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      avatar: user?.avatar || "",
      currentPassword: "",
    },
  });

  // Reset form if user data changes (e.g., on login or after an update)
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
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
               <FormField
                control={form.control}
                name="avatar"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel>Profile Picture</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex flex-wrap gap-4"
                      >
                        {avatarPlaceholders.map(avatar => (
                           <FormItem key={avatar.id} className="flex items-center space-x-3 space-y-0">
                             <FormControl>
                                <RadioGroupItem value={avatar.id} id={`r-${avatar.id}`} className="sr-only" />
                             </FormControl>
                             <FormLabel htmlFor={`r-${avatar.id}`} className="cursor-pointer rounded-full transition-all hover:opacity-80">
                                <Image 
                                  src={avatar.imageUrl} 
                                  alt={avatar.description}
                                  width={80}
                                  height={80}
                                  className={`rounded-full border-4 ${field.value === avatar.id ? 'border-primary ring-2 ring-primary/50' : 'border-transparent'}`}
                                />
                             </FormLabel>
                           </FormItem>
                        ))}
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            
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
  );
}
