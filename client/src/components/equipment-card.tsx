import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Droplets,
  Thermometer,
  Lightbulb,
  Waves,
  Power,
  Settings,
  AlertCircle,
} from "lucide-react";
import type { Equipment } from "@shared/schema";

interface EquipmentCardProps {
  equipment: Equipment;
  onToggle?: (id: string, newState: boolean) => void;
  onConfigure?: (id: string) => void;
}

export function EquipmentCard({ equipment, onToggle, onConfigure }: EquipmentCardProps) {
  const getEquipmentIcon = (type: string) => {
    switch (type) {
      case "pump":
        return <Droplets className="w-5 h-5" />;
      case "heater":
        return <Thermometer className="w-5 h-5" />;
      case "light":
        return <Lightbulb className="w-5 h-5" />;
      case "co2_solenoid":
        return <Waves className="w-5 h-5" />;
      case "filter":
        return <Waves className="w-5 h-5" />;
      default:
        return <Power className="w-5 h-5" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "online":
        return "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-300 dark:border-green-700";
      case "offline":
        return "bg-gray-100 dark:bg-gray-900/30 text-gray-700 dark:text-gray-400 border-gray-300 dark:border-gray-700";
      case "error":
        return "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-300 dark:border-red-700";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const isOn = equipment.state === "on" || equipment.state === "auto";
  const isAutoMode = equipment.state === "auto";

  return (
    <Card className="p-4 hover-elevate" data-testid={`equipment-card-${equipment.id}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-md ${isOn ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
            {getEquipmentIcon(equipment.type)}
          </div>
          <div>
            <h3 className="font-medium" data-testid="text-equipment-name">{equipment.name}</h3>
            <p className="text-sm text-muted-foreground capitalize" data-testid="text-equipment-type">
              {equipment.type.replace('_', ' ')}
            </p>
          </div>
        </div>
        <Badge
          variant="outline"
          className={`${getStatusColor(equipment.status)} text-xs`}
          data-testid={`badge-status-${equipment.status}`}
        >
          {equipment.status}
        </Badge>
      </div>

      <div className="flex items-center justify-between py-3 border-t border-b">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium" data-testid="text-state-label">
            {isAutoMode ? 'Auto Mode' : isOn ? 'Manual On' : 'Off'}
          </span>
          {isAutoMode && (
            <AlertCircle className="w-4 h-4 text-primary" data-testid="icon-auto-mode" />
          )}
        </div>
        <Switch
          checked={isOn}
          onCheckedChange={(checked) => onToggle?.(equipment.id, checked)}
          disabled={equipment.status === "offline" || isAutoMode}
          data-testid={`switch-equipment-${equipment.id}`}
        />
      </div>

      <div className="flex items-center justify-between mt-3">
        {equipment.lastSeen && (
          <span className="text-xs text-muted-foreground" data-testid="text-last-seen">
            Last seen: {new Date(equipment.lastSeen).toLocaleTimeString()}
          </span>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onConfigure?.(equipment.id)}
          data-testid={`button-configure-${equipment.id}`}
        >
          <Settings className="w-4 h-4 mr-1" />
          Configure
        </Button>
      </div>
    </Card>
  );
}
