"use client";

import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import type { TelemetryData } from "@/app/lib/satellite-utils";

interface TelemetryChartsProps {
  data: TelemetryData[];
}

export function TelemetryCharts({ data }: TelemetryChartsProps) {
  const chartConfig = {
    altitude: {
      label: "Altitude",
      color: "hsl(var(--chart-1))",
    },
    speed: {
      label: "Speed",
      color: "hsl(var(--chart-2))",
    },
    batteryLevel: {
      label: "Battery",
      color: "hsl(var(--chart-3))",
    },
  };

  const formatTimestamp = (ts: number) => {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <Card className="bg-card border-white/5 lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Altitude Trend (km)</CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                <XAxis 
                  dataKey="timestamp" 
                  tickFormatter={formatTimestamp} 
                  stroke="rgba(255,255,255,0.3)" 
                  fontSize={10} 
                  minTickGap={50}
                />
                <YAxis domain={['auto', 'auto']} stroke="rgba(255,255,255,0.3)" fontSize={10} />
                <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                <Line
                  type="monotone"
                  dataKey="altitude"
                  stroke="var(--color-altitude)"
                  strokeWidth={2}
                  dot={false}
                  animationDuration={300}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card className="bg-card border-white/5">
        <CardHeader>
          <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Speed (km/s)</CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                <XAxis 
                  dataKey="timestamp" 
                  tickFormatter={formatTimestamp} 
                  stroke="rgba(255,255,255,0.3)" 
                  fontSize={10} 
                  minTickGap={30}
                />
                <YAxis domain={['auto', 'auto']} stroke="rgba(255,255,255,0.3)" fontSize={10} />
                <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                <Line
                  type="monotone"
                  dataKey="speed"
                  stroke="var(--color-speed)"
                  strokeWidth={2}
                  dot={false}
                  animationDuration={300}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card className="bg-card border-white/5 lg:col-span-3">
        <CardHeader>
          <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Battery Lifecycle (%)</CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                <XAxis 
                  dataKey="timestamp" 
                  tickFormatter={formatTimestamp} 
                  stroke="rgba(255,255,255,0.3)" 
                  fontSize={10} 
                  minTickGap={50}
                />
                <YAxis domain={[0, 100]} stroke="rgba(255,255,255,0.3)" fontSize={10} />
                <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                <Line
                  type="stepAfter"
                  dataKey="batteryLevel"
                  stroke="var(--color-batteryLevel)"
                  strokeWidth={2}
                  dot={false}
                  animationDuration={300}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
