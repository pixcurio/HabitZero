"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type { Habit } from "@/lib/types";

type HabitProgressChartProps = {
  // This component is currently not used, but is kept for potential future use.
  // The data structure it expects does not match the current Habit type.
  // It expects a `history` array which is not present.
  habit: Habit & { history: { date: string; value: number }[], unit: string };
};

export default function HabitProgressChart({ habit }: HabitProgressChartProps) {
  const chartData = habit.history.map(entry => ({
    date: new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    value: entry.value,
  }));

  const chartConfig = {
    value: {
      label: habit.unit,
      color: "hsl(var(--primary))",
    },
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Progress History</CardTitle>
        <CardDescription>
          Your logged progress for "{habit.name}" over time.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                // @ts-ignore
                domain={[0, `dataMax + ${Math.ceil(habit.goal * 0.1)}`]}
                allowDataOverflow={true}
              />
               <Tooltip
                cursor={{ fill: 'hsl(var(--accent-foreground))', opacity: 0.1 }}
                content={<ChartTooltipContent 
                  indicator="dot" 
                  formatter={(value, name, props) => {
                    return (
                      <div className="flex flex-col gap-0.5">
                        {/* @ts-ignore */}
                        <span className="text-xs text-muted-foreground">{props.payload.date}</span>
                        <span className="font-bold text-base">{`${value} ${habit.unit}`}</span>
                      </div>
                    )
                  }}
                />}
              />
              <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
