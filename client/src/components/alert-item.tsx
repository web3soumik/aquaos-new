import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertCircle,
  AlertTriangle,
  Info,
  CheckCircle,
  X,
} from "lucide-react";
import type { Alert } from "@shared/schema";

interface AlertItemProps {
  alert: Alert;
  onResolve?: (id: string) => void;
}

export function AlertItem({ alert, onResolve }: AlertItemProps) {
  const getSeverityConfig = (severity: string) => {
    switch (severity) {
      case "critical":
        return {
          icon: <AlertCircle className="w-5 h-5" />,
          color: "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-300 dark:border-red-700",
          badgeVariant: "destructive" as const,
        };
      case "warning":
        return {
          icon: <AlertTriangle className="w-5 h-5" />,
          color: "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 border-yellow-300 dark:border-yellow-700",
          badgeVariant: "outline" as const,
        };
      default:
        return {
          icon: <Info className="w-5 h-5" />,
          color: "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-300 dark:border-blue-700",
          badgeVariant: "secondary" as const,
        };
    }
  };

  const config = getSeverityConfig(alert.severity);

  return (
    <Card
      className={`p-4 border-l-4 ${alert.resolved ? 'opacity-60' : ''} ${config.color}`}
      data-testid={`alert-item-${alert.id}`}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5">{config.icon}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h4 className="font-medium text-sm" data-testid="text-alert-title">
              {alert.title}
            </h4>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Badge variant={config.badgeVariant} className="text-xs capitalize" data-testid={`badge-severity-${alert.severity}`}>
                {alert.severity}
              </Badge>
              {!alert.resolved && (
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-6 w-6"
                  onClick={() => onResolve?.(alert.id)}
                  data-testid={`button-resolve-${alert.id}`}
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
              {alert.resolved && (
                <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" data-testid="icon-resolved" />
              )}
            </div>
          </div>
          <p className="text-sm text-current/90 mb-2" data-testid="text-alert-message">
            {alert.message}
          </p>
          <div className="flex items-center gap-3 text-xs">
            <Badge variant="outline" className="capitalize" data-testid={`badge-category-${alert.category}`}>
              {alert.category}
            </Badge>
            <span className="text-current/70" data-testid="text-alert-time">
              {new Date(alert.createdAt).toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
