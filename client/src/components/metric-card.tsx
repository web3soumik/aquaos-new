import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import type { ParameterReading } from "@shared/schema";

interface MetricCardProps {
  parameter: ParameterReading;
}

export function MetricCard({ parameter }: MetricCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "optimal":
        return "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-300 dark:border-green-700";
      case "warning":
        return "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 border-yellow-300 dark:border-yellow-700";
      case "critical":
        return "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-300 dark:border-red-700";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "rising":
        return <TrendingUp className="w-3 h-3" data-testid="icon-trend-rising" />;
      case "falling":
        return <TrendingDown className="w-3 h-3" data-testid="icon-trend-falling" />;
      default:
        return <Minus className="w-3 h-3" data-testid="icon-trend-stable" />;
    }
  };

  const formatTimestamp = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (seconds < 60) return `${seconds}s ago`;
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return new Date(date).toLocaleDateString();
  };

  return (
    <Card className="p-4 hover-elevate" data-testid={`metric-card-${parameter.name.toLowerCase().replace(/\s+/g, '-')}`}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="text-sm text-muted-foreground font-medium" data-testid="text-parameter-name">
            {parameter.name}
          </p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-mono font-semibold tracking-tight" data-testid="text-parameter-value">
              {parameter.value.toFixed(2)}
            </span>
            <span className="text-sm text-muted-foreground font-mono" data-testid="text-parameter-unit">
              {parameter.unit}
            </span>
          </div>
        </div>
        <Badge
          variant="outline"
          className={`${getStatusColor(parameter.status)} text-xs capitalize`}
          data-testid={`badge-status-${parameter.status}`}
        >
          {parameter.status}
        </Badge>
      </div>

      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-1 text-muted-foreground">
          {getTrendIcon(parameter.trend)}
          <span data-testid="text-trend">{parameter.trend}</span>
        </div>
        {parameter.target && (
          <span className="text-muted-foreground font-mono" data-testid="text-target">
            Target: {parameter.target.toFixed(1)}
          </span>
        )}
      </div>

      {(parameter.min !== undefined || parameter.max !== undefined) && (
        <div className="mt-3 pt-3 border-t">
          <div className="h-1 bg-muted rounded-full relative overflow-hidden">
            {parameter.min !== undefined && parameter.max !== undefined && (
              <div
                className="absolute h-full bg-primary/30"
                style={{
                  left: `${((parameter.min - (parameter.min - 1)) / ((parameter.max + 1) - (parameter.min - 1))) * 100}%`,
                  right: `${100 - ((parameter.max - (parameter.min - 1)) / ((parameter.max + 1) - (parameter.min - 1))) * 100}%`,
                }}
              />
            )}
            {parameter.min !== undefined && parameter.max !== undefined && (
              <div
                className="absolute w-2 h-2 bg-primary rounded-full -translate-y-0.5"
                style={{
                  left: `${((parameter.value - (parameter.min - 1)) / ((parameter.max + 1) - (parameter.min - 1))) * 100}%`,
                  transform: 'translateX(-50%) translateY(-25%)',
                }}
              />
            )}
          </div>
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span data-testid="text-min">{parameter.min?.toFixed(1) || '-'}</span>
            <span data-testid="text-max">{parameter.max?.toFixed(1) || '-'}</span>
          </div>
        </div>
      )}

      <div className="mt-2 text-xs text-muted-foreground" data-testid="text-last-updated">
        {formatTimestamp(parameter.lastUpdated)}
      </div>
    </Card>
  );
}
