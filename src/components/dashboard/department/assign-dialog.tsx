"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/lib/auth";
import type { User, Complaint } from "@/lib/data";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";

const FormSchema = z.object({
  employeeIds: z.array(z.string()).refine((value) => value.some((item) => item), {
    message: "You have to select at least one employee.",
  }),
});

export function AssignDialog({ complaint, employees }: { complaint: Complaint; employees: User[] }) {
  const [open, setOpen] = useState(false);
  const { updateComplaint } = useAuth();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      employeeIds: complaint.assignedTo || [],
    },
  });

  function onSubmit(data: z.infer<typeof FormSchema>) {
    updateComplaint(complaint.id, { assignedTo: data.employeeIds, status: data.employeeIds.length > 0 ? 'in_progress' : 'submitted' });
    toast({
      title: "Complaint Assigned",
      description: `${data.employeeIds.length} employee(s) have been assigned to the complaint.`,
    });
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">Assign</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Assign Employees</DialogTitle>
          <DialogDescription>Select employees to assign to "{complaint.title}".</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="employeeIds"
              render={() => (
                <FormItem>
                  <ScrollArea className="h-48">
                    <div className="mb-4">
                      <FormLabel className="text-base">Department Employees</FormLabel>
                    </div>
                    {employees.map((item) => (
                      <FormField
                        key={item.id}
                        control={form.control}
                        name="employeeIds"
                        render={({ field }) => {
                          return (
                            <FormItem
                              key={item.id}
                              className="flex flex-row items-start space-x-3 space-y-0 py-2"
                            >
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(item.id)}
                                  onCheckedChange={(checked) => {
                                    return checked
                                      ? field.onChange([...(field.value || []), item.id])
                                      : field.onChange(
                                          (field.value || [])?.filter(
                                            (value) => value !== item.id
                                          )
                                        );
                                  }}
                                />
                              </FormControl>
                              <FormLabel className="font-normal">
                                {item.name} <span className="text-xs text-muted-foreground">({item.email})</span>
                              </FormLabel>
                            </FormItem>
                          );
                        }}
                      />
                    ))}
                  </ScrollArea>
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit">Save Assignment</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
