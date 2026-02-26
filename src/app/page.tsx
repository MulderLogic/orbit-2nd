"use client";

import { useEffect, useState, useCallback } from 'react';
import { 
  Satellite, 
  Activity, 
  Battery, 
  Navigation, 
  Cpu, 
  Radio, 
  Bell, 
  ShieldAlert,
  ChevronRight,
  Menu
} from 'lucide-react';
import { detectAndExplainAnomaly } from '@/ai/flows/detect-and-explain-anomaly-flow';
import type { DetectAndExplainAnomalyOutput } from '@/ai/flows/detect-and-explain-anomaly-flow';
import { StatusCard } from '@/components/dashboard/StatusCard';
import { TelemetryCharts } from '@/components/dashboard/TelemetryCharts';
import { AnomalyCenter } from '@/components/dashboard/AnomalyCenter';
import { generateNextTelemetry, getInitialTelemetry, type TelemetryData } from '@/app/lib/satellite-utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Toaster } from '@/components/ui/toaster';
import { useToast } from '@/hooks/use-toast';

const SATELLITE_ID = "ORBIT-1ST-ALPHA";

export default function Dashboard() {
  const [telemetry, setTelemetry] = useState<TelemetryData[]>(getInitialTelemetry());
  const [alerts, setAlerts] = useState<(DetectAndExplainAnomalyOutput & { timestamp: number; satelliteId: string })[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { toast } = useToast();

  const current = telemetry[telemetry.length - 1];
  const previous = telemetry[telemetry.length - 2];

  const getTrend = (current: number, prev: number) => {
    if (current > prev) return 'up';
    if (current < prev) return 'down';
    return 'stable';
  };

  const handleAnomalyCheck = useCallback(async (currentData: TelemetryData, history: TelemetryData[]) => {
    setIsAnalyzing(true);
    try {
      const result = await detectAndExplainAnomaly({
        satelliteId: SATELLITE_ID,
        currentTelemetry: currentData,
        historicalTelemetry: history.slice(-10),
      });

      setAlerts(prev => {
        const newAlert = { ...result, timestamp: Date.now(), satelliteId: SATELLITE_ID };
        // Avoid duplicates if needed, or keep a rolling window
        return [...prev, newAlert].slice(-50);
      });

      if (result.anomalyDetected) {
        toast({
          title: "Anomaly Alert!",
          description: result.summary,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("AI Analysis failed", error);
    } finally {
      setIsAnalyzing(false);
    }
  }, [toast]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTelemetry(prev => {
        const next = generateNextTelemetry(prev[prev.length - 1]);
        const newTelemetry = [...prev, next].slice(-50);
        
        // Trigger AI analysis every 3rd data point to save on tokens/load
        if (newTelemetry.length % 3 === 0) {
          handleAnomalyCheck(next, prev);
        }
        
        return newTelemetry;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [handleAnomalyCheck]);

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-white/5 bg-background/80 backdrop-blur-md">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10 text-primary glow-purple">
              <Satellite className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold font-headline tracking-tight">OrbitalPulse</h1>
              <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest leading-none">by MulderLogic</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6">
            <Button variant="ghost" className="text-sm font-medium text-muted-foreground hover:text-primary">Dashboard</Button>
            <Button variant="ghost" className="text-sm font-medium text-muted-foreground hover:text-primary">Fleet</Button>
            <Button variant="ghost" className="text-sm font-medium text-muted-foreground hover:text-primary">Missions</Button>
            <Button variant="ghost" className="text-sm font-medium text-muted-foreground hover:text-primary">Analytics</Button>
          </nav>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/5">
              <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-tight">Live Link</span>
            </div>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              {alerts.some(a => a.anomalyDetected) && (
                <span className="absolute top-2 right-2 h-2 w-2 bg-red-500 rounded-full ring-2 ring-background" />
              )}
            </Button>
            <Button variant="outline" size="icon" className="md:hidden">
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Info Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="px-3 py-1 border-primary/20 bg-primary/5 text-primary">
              <Cpu className="h-3 w-3 mr-1" /> ACTIVE
            </Badge>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold font-headline">{SATELLITE_ID}</h2>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
              <span className="text-muted-foreground font-medium">LEO Orbit 4A</span>
            </div>
          </div>
          <div className="flex items-center gap-4 text-sm font-medium text-muted-foreground">
            <div className="flex items-center gap-2">
              <Radio className="h-4 w-4" />
              <span>Freq: 14.5GHz</span>
            </div>
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4" />
              <span>Ping: 142ms</span>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-4">
          {/* Main Content Area */}
          <div className="lg:col-span-3 space-y-6">
            {/* Real-time Status Grid */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <StatusCard 
                title="Altitude"
                value={current.altitude}
                unit="km"
                trend={getTrend(current.altitude, previous.altitude)}
                icon={<Navigation className="h-5 w-5" />}
                color="bg-primary"
              />
              <StatusCard 
                title="Speed"
                value={current.speed}
                unit="km/s"
                trend={getTrend(current.speed, previous.speed)}
                icon={<Activity className="h-5 w-5" />}
                color="bg-accent"
              />
              <StatusCard 
                title="Battery"
                value={current.batteryLevel}
                unit="%"
                trend={getTrend(current.batteryLevel, previous.batteryLevel)}
                icon={<Battery className="h-5 w-5" />}
                color="bg-emerald-400"
              />
            </div>

            {/* Historical Charts */}
            <TelemetryCharts data={telemetry} />
          </div>

          {/* Sidebar / Anomaly Center */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10 text-primary">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">AI Guard</p>
                  <p className="text-sm font-semibold">{isAnalyzing ? 'Analyzing Stream...' : 'Monitoring Stream'}</p>
                </div>
              </div>
              {isAnalyzing && (
                <div className="flex gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce [animation-delay:-0.3s]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce [animation-delay:-0.15s]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce" />
                </div>
              )}
            </div>
            
            <AnomalyCenter alerts={alerts} />
          </div>
        </div>
      </main>

      <footer className="border-t border-white/5 py-8 mt-12 bg-black/20">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">© 2024 OrbitalPulse. Advanced Telemetry Visualization System.</p>
          <div className="flex items-center gap-6">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Ground Station: Seoul-G1</span>
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Latency: 0.002s</span>
          </div>
        </div>
      </footer>
      
      <Toaster />
    </div>
  );
}
