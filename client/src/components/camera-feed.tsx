import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Maximize2,
  Camera,
  Video,
  Settings,
  Circle,
} from "lucide-react";
import type { CameraFeed } from "@shared/schema";

interface CameraFeedProps {
  camera: CameraFeed;
  className?: string;
}

export function CameraFeedComponent({ camera, className }: CameraFeedProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "online":
        return "bg-green-500";
      case "recording":
        return "bg-red-500 animate-pulse";
      default:
        return "bg-gray-500";
    }
  };

  return (
    <Card className={`overflow-hidden ${className}`} data-testid={`camera-feed-${camera.id}`}>
      <div className="relative aspect-video bg-muted">
        {/* Camera feed placeholder - would be actual video stream in production */}
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/5 to-primary/10">
          <div className="text-center">
            <Video className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground" data-testid="text-camera-name">
              {camera.name}
            </p>
            <p className="text-xs text-muted-foreground capitalize" data-testid="text-camera-position">
              {camera.position.replace('_', ' ')}
            </p>
          </div>
        </div>

        {/* Status indicator */}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${getStatusColor(camera.status)}`} data-testid={`indicator-status-${camera.status}`} />
          <Badge variant="secondary" className="text-xs backdrop-blur-sm bg-background/80" data-testid="badge-resolution">
            {camera.resolution}
          </Badge>
        </div>

        {/* Controls overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/60 to-transparent opacity-0 hover:opacity-100 transition-opacity">
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="secondary"
                className="backdrop-blur-sm bg-background/80"
                data-testid="button-snapshot"
              >
                <Camera className="w-4 h-4 mr-1" />
                Snapshot
              </Button>
              <Button
                size="sm"
                variant={camera.status === "recording" ? "destructive" : "secondary"}
                className="backdrop-blur-sm bg-background/80"
                data-testid="button-record"
              >
                <Circle className="w-4 h-4 mr-1" />
                {camera.status === "recording" ? "Stop" : "Record"}
              </Button>
            </div>
            <div className="flex gap-2">
              <Button
                size="icon"
                variant="secondary"
                className="backdrop-blur-sm bg-background/80"
                data-testid="button-settings"
              >
                <Settings className="w-4 h-4" />
              </Button>
              <Button
                size="icon"
                variant="secondary"
                className="backdrop-blur-sm bg-background/80"
                data-testid="button-fullscreen"
              >
                <Maximize2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Timestamp overlay */}
        <div className="absolute top-3 right-3">
          <Badge variant="secondary" className="text-xs backdrop-blur-sm bg-background/80 font-mono" data-testid="text-timestamp">
            {new Date().toLocaleTimeString()}
          </Badge>
        </div>
      </div>
    </Card>
  );
}
