import { ReactNode } from 'react';
import { Card } from '@/components/ui/card';

interface StatusCardProps {
  title: string;
  value: string | number;
  unit: string;
  icon: ReactNode;
  trend?: 'up' | 'down' | 'stable';
  color?: string;
}

export function StatusCard({ title, value, unit, icon, trend, color }: StatusCardProps) {
  return (
    <Card className="bg-card border-white/5 overflow-hidden group hover:border-primary/50 transition-all">
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="p-2 rounded-lg bg-white/5 text-muted-foreground group-hover:text-primary transition-colors">
            {icon}
          </div>
          {trend && (
            <div className={`text-xs font-medium px-2 py-0.5 rounded-full ${
              trend === 'up' ? 'bg-green-500/10 text-green-400' :
              trend === 'down' ? 'bg-red-500/10 text-red-400' :
              'bg-blue-500/10 text-blue-400'
            }`}>
              {trend.toUpperCase()}
            </div>
          )}
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{title}</p>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold font-headline">{value}</span>
            <span className="text-sm text-muted-foreground font-medium">{unit}</span>
          </div>
        </div>
      </div>
      <div className={`h-1 w-full opacity-50 ${color || 'bg-primary'}`} />
    </Card>
  );
}
