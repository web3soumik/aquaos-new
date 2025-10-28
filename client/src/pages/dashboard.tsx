import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MetricCard } from "@/components/metric-card";
import { EquipmentCard } from "@/components/equipment-card";
import { CameraFeedComponent } from "@/components/camera-feed";
import { AlertItem } from "@/components/alert-item";
import { SensorChart } from "@/components/sensor-chart";
import { AquariumDialog } from "@/components/aquarium-dialog";
import { EquipmentDialog } from "@/components/equipment-dialog";
import { SensorDialog } from "@/components/sensor-dialog";
import { useWebSocket } from "@/hooks/use-websocket";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Droplets,
  Waves,
  Activity,
  Bell,
  TrendingUp,
  Server,
  Loader2,
  Plus,
} from "lucide-react";
import type { ParameterReading, Equipment, Alert, CameraFeed, DashboardStats, Aquarium, SensorReading } from "@shared/schema";

export default function Dashboard() {
  const [selectedAquarium, setSelectedAquarium] = useState<string | null>(null);

  // Fetch user's aquariums
  const { data: aquariums = [], isLoading: aquariumsLoading } = useQuery<Aquarium[]>({
    queryKey: ["/api/aquariums"],
  });

  // Set first aquarium as selected
  useEffect(() => {
    if (aquariums.length > 0 && !selectedAquarium) {
      setSelectedAquarium(aquariums[0].id);
    }
  }, [aquariums, selectedAquarium]);

  // Fetch dashboard stats
  const { data: stats } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
    enabled: !!selectedAquarium,
  });

  // Fetch sensor readings
  const { data: sensorReadings = [], refetch: refetchSensors } = useQuery<SensorReading[]>({
    queryKey: ["/api/aquariums", selectedAquarium, "sensors"],
    enabled: !!selectedAquarium,
  });

  // Fetch equipment
  const { data: equipment = [], refetch: refetchEquipment } = useQuery<Equipment[]>({
    queryKey: ["/api/aquariums", selectedAquarium, "equipment"],
    enabled: !!selectedAquarium,
  });

  // Fetch alerts
  const { data: alerts = [], refetch: refetchAlerts } = useQuery<Alert[]>({
    queryKey: ["/api/aquariums", selectedAquarium, "alerts"],
    enabled: !!selectedAquarium,
  });

  // Fetch cameras
  const { data: cameras = [] } = useQuery<CameraFeed[]>({
    queryKey: ["/api/aquariums", selectedAquarium, "cameras"],
    enabled: !!selectedAquarium,
  });

  // WebSocket for real-time updates
  useWebSocket((message) => {
    console.log("WebSocket message:", message);
    
    // Refetch data based on event type
    if (message.event.startsWith("sensor:")) {
      refetchSensors();
    } else if (message.event.startsWith("equipment:")) {
      refetchEquipment();
    } else if (message.event.startsWith("alert:")) {
      refetchAlerts();
    }
  });

  // Equipment control mutation
  const controlEquipmentMutation = useMutation({
    mutationFn: async ({ id, state }: { id: string; state: string }) => {
      return await apiRequest("POST", `/api/equipment/${id}/control`, { state });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/aquariums", selectedAquarium, "equipment"] });
    },
  });

  // Alert resolution mutation
  const resolveAlertMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("PATCH", `/api/alerts/${id}/resolve`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/aquariums", selectedAquarium, "alerts"] });
    },
  });

  // Convert sensor readings to parameters
  const parameters: ParameterReading[] = [];
  const parameterGroups = new Map<string, SensorReading[]>();
  
  sensorReadings.forEach(reading => {
    if (!parameterGroups.has(reading.parameterName)) {
      parameterGroups.set(reading.parameterName, []);
    }
    parameterGroups.get(reading.parameterName)!.push(reading);
  });

  parameterGroups.forEach((readings, name) => {
    if (readings.length > 0) {
      const latest = readings[0];
      const value = parseFloat(latest.value);
      
      // Determine status and trend (simplified for MVP)
      let status: "optimal" | "warning" | "critical" = "optimal";
      let trend: "rising" | "falling" | "stable" = "stable";
      
      if (readings.length > 1) {
        const previous = parseFloat(readings[1].value);
        if (value > previous + 0.1) trend = "rising";
        else if (value < previous - 0.1) trend = "falling";
      }

      parameters.push({
        name,
        value,
        unit: latest.unit,
        status,
        trend,
        lastUpdated: new Date(latest.recordedAt),
      });
    }
  });

  // Prepare chart data
  const chartData = parameterGroups.get("pH")?.map(reading => ({
    timestamp: reading.recordedAt.toString(),
    value: parseFloat(reading.value),
  })) || [];

  if (aquariumsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!selectedAquarium || aquariums.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <Droplets className="w-16 h-16 mx-auto text-primary mb-4" />
          <h2 className="text-2xl font-bold mb-2">No Aquariums Found</h2>
          <p className="text-muted-foreground mb-4">
            Get started by creating your first aquarium to begin monitoring.
          </p>
          <AquariumDialog />
        </Card>
      </div>
    );
  }

  const defaultStats: DashboardStats = stats || {
    totalTanks: aquariums.length,
    activeAlerts: alerts.filter(a => !a.resolved).length,
    equipmentOnline: equipment.filter(e => e.status === "online").length,
    systemHealth: 100,
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
                <Waves className="w-7 h-7 text-primary" />
                AquaOS Dashboard
              </h1>
              <p className="text-sm text-muted-foreground mt-1" data-testid="text-page-subtitle">
                Real-time aquarium monitoring and control
              </p>
            </div>
            <div className="flex items-center gap-3">
              {aquariums.length > 1 && (
                <Select
                  value={selectedAquarium || undefined}
                  onValueChange={setSelectedAquarium}
                  data-testid="select-aquarium"
                >
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Select aquarium" />
                  </SelectTrigger>
                  <SelectContent>
                    {aquariums.map((aquarium) => (
                      <SelectItem key={aquarium.id} value={aquarium.id}>
                        {aquarium.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              <AquariumDialog trigger={
                <Button variant="outline" size="sm" data-testid="button-add-aquarium">
                  <Droplets className="w-4 h-4 mr-2" />
                  Add Tank
                </Button>
              } />
              <Badge variant="outline" className="text-sm" data-testid="badge-system-health">
                <Activity className="w-4 h-4 mr-1 text-green-600" />
                System Health: {defaultStats.systemHealth}%
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium" data-testid="text-stat-tanks-label">
                  Active Tanks
                </p>
                <p className="text-3xl font-bold mt-1" data-testid="text-stat-tanks-value">
                  {defaultStats.totalTanks}
                </p>
              </div>
              <Droplets className="w-8 h-8 text-primary opacity-80" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium" data-testid="text-stat-alerts-label">
                  Active Alerts
                </p>
                <p className="text-3xl font-bold mt-1" data-testid="text-stat-alerts-value">
                  {defaultStats.activeAlerts}
                </p>
              </div>
              <Bell className="w-8 h-8 text-yellow-600 opacity-80" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium" data-testid="text-stat-equipment-label">
                  Equipment Online
                </p>
                <p className="text-3xl font-bold mt-1" data-testid="text-stat-equipment-value">
                  {defaultStats.equipmentOnline}
                </p>
              </div>
              <Server className="w-8 h-8 text-green-600 opacity-80" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium" data-testid="text-stat-health-label">
                  System Health
                </p>
                <p className="text-3xl font-bold mt-1" data-testid="text-stat-health-value">
                  {defaultStats.systemHealth}%
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-600 opacity-80" />
            </div>
          </Card>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column - Parameters */}
          <div className="lg:col-span-3 space-y-4">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold" data-testid="text-section-parameters">
                  Water Parameters
                </h2>
                <SensorDialog aquariumId={selectedAquarium} />
              </div>
              <div className="space-y-4">
                {parameters.length > 0 ? (
                  parameters.map((param) => (
                    <MetricCard key={param.name} parameter={param} />
                  ))
                ) : (
                  <Card className="p-4 text-center text-muted-foreground">
                    <p className="mb-3">No sensor data available</p>
                    <SensorDialog
                      aquariumId={selectedAquarium}
                      trigger={
                        <Button variant="outline" size="sm">
                          <Plus className="w-4 h-4 mr-2" />
                          Add First Reading
                        </Button>
                      }
                    />
                  </Card>
                )}
              </div>
            </div>
          </div>

          {/* Middle Column - Camera & Charts */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <h2 className="text-lg font-semibold mb-4" data-testid="text-section-camera">
                Live Camera Feed
              </h2>
              {cameras.length > 0 ? (
                <CameraFeedComponent camera={cameras[0]} />
              ) : (
                <Card className="p-12 text-center">
                  <p className="text-muted-foreground">No camera feeds configured</p>
                </Card>
              )}
            </div>

            {chartData.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold mb-4" data-testid="text-section-trends">
                  Parameter Trends
                </h2>
                <SensorChart
                  title="pH Level"
                  data={chartData}
                  unit="pH"
                  target={7.0}
                  min={6.5}
                  max={7.5}
                  color="hsl(var(--chart-1))"
                />
              </div>
            )}
          </div>

          {/* Right Column - Equipment & Alerts */}
          <div className="lg:col-span-3 space-y-6">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold" data-testid="text-section-equipment">
                  Equipment Status
                </h2>
                <EquipmentDialog aquariumId={selectedAquarium} />
              </div>
              <div className="space-y-4">
                {equipment.length > 0 ? (
                  equipment.map((eq) => (
                    <EquipmentCard
                      key={eq.id}
                      equipment={eq}
                      onToggle={(id, state) => {
                        controlEquipmentMutation.mutate({ id, state: state ? "on" : "off" });
                      }}
                      onConfigure={(id) => console.log("Configure", id)}
                    />
                  ))
                ) : (
                  <Card className="p-4 text-center text-muted-foreground">
                    <p className="mb-3">No equipment configured</p>
                    <EquipmentDialog
                      aquariumId={selectedAquarium}
                      trigger={
                        <Button variant="outline" size="sm">
                          <Plus className="w-4 h-4 mr-2" />
                          Add First Equipment
                        </Button>
                      }
                    />
                  </Card>
                )}
              </div>
            </div>

            <div>
              <h2 className="text-lg font-semibold mb-4" data-testid="text-section-alerts">
                Recent Alerts
              </h2>
              <div className="space-y-3">
                {alerts.length > 0 ? (
                  alerts.slice(0, 5).map((alert) => (
                    <AlertItem
                      key={alert.id}
                      alert={alert}
                      onResolve={(id) => resolveAlertMutation.mutate(id)}
                    />
                  ))
                ) : (
                  <Card className="p-4 text-center text-muted-foreground">
                    No alerts
                  </Card>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
