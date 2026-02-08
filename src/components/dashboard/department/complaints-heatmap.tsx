"use client";

import type { Complaint } from "@/lib/data";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import {
  ChartContainer,
  ChartTooltipContent,
} from "@/components/ui/chart";

export default function ComplaintsHeatmap({ data }: { data: Complaint[] }) {
  const processData = (complaints: Complaint[]) => {
    const locationCounts: { [key: string]: number } = {};
    complaints.forEach((complaint) => {
      if (complaint.location.type === "address") {
        const locality = complaint.location.value.split(",")[1]?.trim() || "Unknown";
        locationCounts[locality] = (locationCounts[locality] || 0) + 1;
      }
    });

    return Object.entries(locationCounts)
      .map(([name, value]) => ({ name, complaints: value }))
      .sort((a, b) => a.complaints - b.complaints);
  };

  const chartData = processData(data);

  return (
    <ChartContainer config={{}} className="h-[250px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} layout="vertical" margin={{ left: 20, right: 20 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" dataKey="complaints" />
          <YAxis
            type="category"
            dataKey="name"
            tickLine={false}
            axisLine={false}
            tickMargin={10}
            width={120}
            />
          <Tooltip cursor={{ fill: 'hsl(var(--muted))' }} content={<ChartTooltipContent />} />
          <Bar dataKey="complaints" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
