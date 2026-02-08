"use client";

import type { Complaint, User } from "@/lib/data";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, LabelList } from "recharts";
import {
  ChartContainer,
  ChartTooltipContent,
} from "@/components/ui/chart";

export default function EmployeePerformanceChart({ complaints, employees }: { complaints: Complaint[], employees: User[] }) {
  const processData = (complaints: Complaint[], employees: User[]) => {
    const performance: { [key: string]: { name: string; resolved: number } } = {};
    
    employees.forEach(emp => {
        performance[emp.id] = { name: emp.name.split(' ')[0], resolved: 0 };
    });

    complaints.forEach((complaint) => {
      if (complaint.status === 'resolved' && complaint.assignedTo) {
        complaint.assignedTo.forEach(employeeId => {
          if (performance[employeeId]) {
            performance[employeeId].resolved += 1;
          }
        });
      }
    });

    return Object.values(performance).sort((a, b) => b.resolved - a.resolved);
  };

  const chartData = processData(complaints, employees);
  
  if (chartData.length === 0) {
    return <div className="flex h-[250px] items-center justify-center text-muted-foreground">No data to display.</div>
  }

  const chartConfig = {
    resolved: {
      label: "Resolved Complaints",
      color: "hsl(var(--primary))",
    },
  };

  return (
    <ChartContainer config={chartConfig} className="h-[250px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 20, right: 20 }}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="name" tickLine={false} tickMargin={10} axisLine={false} />
          <YAxis />
          <Tooltip cursor={{ fill: 'hsl(var(--muted))' }} content={<ChartTooltipContent />} />
          <Bar dataKey="resolved" fill="var(--color-resolved)" radius={4}>
            <LabelList position="top" offset={10} className="fill-foreground" fontSize={12} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
