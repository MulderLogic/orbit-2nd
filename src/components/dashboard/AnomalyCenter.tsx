import { AlertTriangle, Info, ShieldCheck } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { DetectAndExplainAnomalyOutput } from '@/ai/flows/detect-and-explain-anomaly-flow';

interface AnomalyCenterProps {
  alerts: (DetectAndExplainAnomalyOutput & { timestamp: number; satelliteId: string })[];
}

export function AnomalyCenter({ alerts }: AnomalyCenterProps) {
  const activeAnomalies = alerts.filter(a => a.anomalyDetected);

  return (
    <Card className="h-full bg-card border-white/5">
      <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 py-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-primary" />
          <CardTitle className="text-lg">System Integrity</CardTitle>
        </div>
        <Badge variant={activeAnomalies.length > 0 ? "destructive" : "secondary"}>
          {activeAnomalies.length} Alerts
        </Badge>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[400px]">
          {alerts.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <Info className="h-10 w-10 mx-auto mb-4 opacity-20" />
              <p>Monitoring telemetry for anomalies...</p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {[...alerts].reverse().map((alert, idx) => (
                <div key={idx} className={`p-4 transition-colors ${alert.anomalyDetected ? 'bg-red-500/5' : 'hover:bg-white/5'}`}>
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-full shrink-0 ${alert.anomalyDetected ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-500'}`}>
                      {alert.anomalyDetected ? <AlertTriangle className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-4">
                        <p className="text-sm font-semibold">{alert.anomalyDetected ? 'Anomaly Detected' : 'Nominal Operations'}</p>
                        <span className="text-[10px] text-muted-foreground uppercase font-medium">
                          {new Date(alert.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{alert.summary}</p>
                      {alert.anomalyDetected && (
                        <div className="mt-2 space-y-2">
                          <div className="bg-black/20 p-2 rounded border border-red-500/20">
                            <p className="text-[10px] font-bold text-red-400 uppercase mb-1">Potential Causes</p>
                            <p className="text-[10px] text-muted-foreground">{alert.potentialCauses}</p>
                          </div>
                          <div className="bg-black/20 p-2 rounded border border-primary/20">
                            <p className="text-[10px] font-bold text-primary uppercase mb-1">Implications</p>
                            <p className="text-[10px] text-muted-foreground">{alert.implications}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
