
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { AppLogo } from "@/components/icons";
import { useAuth } from "@/lib/auth";

const formSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email(),
  role: z.enum(["citizen", "employee", "hod"]),
  departmentId: z.string().optional(),
  newDepartmentName: z.string().optional(),
}).refine((data) => data.role !== 'employee' || !!data.departmentId, {
    message: "Department is required for employees.",
    path: ["departmentId"],
}).refine((data) => data.role !== 'hod' || (!!data.newDepartmentName && data.newDepartmentName.length > 2), {
    message: "Department name must be at least 3 characters.",
    path: ["newDepartmentName"],
});

export default function SignupPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { signup, departments, isAuthLoaded } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      role: "citizen",
      departmentId: "",
      newDepartmentName: "",
    },
  });

  const role = form.watch("role");

  function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    
    signup(values);
    
    setIsLoading(false);
    let message = "Your account has been created successfully.";
    if (values.role === 'employee') {
      message = "Your request has been sent to the department head for approval.";
    } else if (values.role === 'hod') {
      message = "Your request to create a new department has been sent to the admin for approval.";
    }
    
    toast({
      title: "Signup Successful",
      description: message,
    });
    router.push("/");
  }

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <Card className="shadow-2xl">
          <CardHeader className="text-center">
             <div className="mx-auto mb-4 flex items-center justify-center gap-2">
              <AppLogo className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold tracking-tight text-primary">
                e-Governance Hub
              </h1>
            </div>
            <CardTitle className="text-2xl">Create an Account</CardTitle>
            <CardDescription>
              Join the platform to engage with civic services.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Jane Doe" {...field} disabled={isLoading} />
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
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input placeholder="jane.doe@example.com" {...field} disabled={isLoading} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>I am a...</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoading}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select your role" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="citizen">Citizen</SelectItem>
                          <SelectItem value="employee">Government Employee</SelectItem>
                          <SelectItem value="hod">HOD (Head of Department)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        Employees and HODs must be approved.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {role === 'employee' && (
                  <FormField
                    control={form.control}
                    name="departmentId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Department</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoading || !isAuthLoaded}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={!isAuthLoaded ? "Loading departments..." : "Select your department"} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {departments.filter(d => d.headId).map(dept => (
                              <SelectItem key={dept.id} value={dept.id}>{dept.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {role === 'hod' && (
                    <FormField
                    control={form.control}
                    name="newDepartmentName"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>New Department Name</FormLabel>
                        <FormControl>
                            <Input placeholder="e.g., Public Works" {...field} disabled={isLoading} />
                        </FormControl>
                        <FormDescription>
                            Enter the name for the new department you will head.
                        </FormDescription>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                )}

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Creating Account..." : "Create Account"}
                </Button>
              </form>
            </Form>
            <div className="mt-6 text-center text-sm">
              Already have an account?{" "}
              <Link href="/" className="font-medium text-primary hover:underline">
                Sign in
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
