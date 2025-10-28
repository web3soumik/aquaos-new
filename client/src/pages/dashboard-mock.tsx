import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MetricCard } from "@/components/metric-card";
import { EquipmentCard } from "@/components/equipment-card";
import { CameraFeedComponent } from "@/components/camera-feed";
import { AlertItem } from "@/components/alert-item";
import { SensorChart } from "@/components/sensor-chart";
import {
  Droplets,
  Waves,
  Activity,
  Bell,
  TrendingUp,
  Server,
} from "lucide-react";
import type { ParameterReading, Equipment, Alert, CameraFeed, DashboardStats } from "@shared/schema";

export default function Dashboard() {
  const [selectedAquarium, setSelectedAquarium] = useState("default");

  // Mock data for demonstration - would be real API calls in production
  const mockParameters: ParameterReading[] = [
    {
      name: "pH Level",
      value: 7.2,
      unit: "pH",
      status: "optimal",
      trend: "stable",
      target: 7.0,
      min: 6.5,
      max: 7.5,
      lastUpdated: new Date(),
    },
    {
      name: "Temperature",
      value: 25.3,
      unit: "°C",
      status: "optimal",
      trend: "rising",
      target: 25.0,
      min: 24.0,
      max: 26.0,
      lastUpdated: new Date(),
    },
    {
      name: "TDS",
      value: 285,
      unit: "ppm",
      status: "warning",
      trend: "stable",
      target: 250,
      min: 200,
      max: 300,
      lastUpdated: new Date(),
    },
    {
      name: "Dissolved O₂",
      value: 7.8,
      unit: "mg/L",
      status: "optimal",
      trend: "stable",
      target: 8.0,
      min: 6.0,
      max: 9.0,
      lastUpdated: new Date(),
    },
  ];

  const mockEquipment: Equipment[] = [
    {
      id: "eq1",
      aquariumId: selectedAquarium,
      name: "Main Filter",
      type: "filter",
      deviceMac: "00:1B:44:11:3A:B7",
      configuration: {},
      status: "online",
      state: "on",
      lastSeen: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "eq2",
      aquariumId: selectedAquarium,
      name: "CO₂ Solenoid",
      type: "co2_solenoid",
      deviceMac: "00:1B:44:11:3A:B8",
      configuration: {},
      status: "online",
      state: "auto",
      lastSeen: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "eq3",
      aquariumId: selectedAquarium,
      name: "LED Light",
      type: "light",
      deviceMac: "00:1B:44:11:3A:B9",
      configuration: {},
      status: "online",
      state: "on",
      lastSeen: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "eq4",
      aquariumId: selectedAquarium,
      name: "Dosing Pump 1",
      type: "pump",
      deviceMac: "00:1B:44:11:3A:BA",
      configuration: {},
      status: "online",
      state: "auto",
      lastSeen: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  const mockAlerts: Alert[] = [
    {
      id: "a1",
      aquariumId: selectedAquarium,
      severity: "warning",
      category: "parameter",
      title: "TDS Slightly Elevated",
      message: "Total dissolved solids reading is 35 ppm above target. Consider a partial water change.",
      resolved: false,
      createdAt: new Date(),
    },
    {
      id: "a2",
      aquariumId: selectedAquarium,
      severity: "info",
      category: "system",
      title: "Scheduled Maintenance Due",
      message: "Filter cleaning is due in 2 days. Check filter media and clean if necessary.",
      resolved: false,
      createdAt: new Date(Date.now() - 3600000),
    },
  ];

  const mockCamera: CameraFeed = {
    id: "cam1",
    aquariumId: selectedAquarium,
    name: "Main View",
    position: "main",
    streamUrl: "",
    resolution: "1080p",
    status: "online",
    lastSnapshot: "",
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockChartData = Array.from({ length: 24 }, (_, i) => ({
    timestamp: new Date(Date.now() - (23 - i) * 3600000).toISOString(),
    value: 7.0 + Math.random() * 0.4,
  }));

  const stats: DashboardStats = {
    totalTanks: 1,
    activeAlerts: 2,
    equipmentOnline: 4,
    systemHealth: 98,
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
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
              <Badge variant="outline" className="text-sm" data-testid="badge-system-health">
                <Activity className="w-4 h-4 mr-1 text-green-600" />
                System Health: {stats.systemHealth}%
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
                  {stats.totalTanks}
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
                  {stats.activeAlerts}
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
                  {stats.equipmentOnline}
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
                  {stats.systemHealth}%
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
              <h2 className="text-lg font-semibold mb-4" data-testid="text-section-parameters">
                Water Parameters
              </h2>
              <div className="space-y-4">
                {mockParameters.map((param) => (
                  <MetricCard key={param.name} parameter={param} />
                ))}
              </div>
            </div>
          </div>

          {/* Middle Column - Camera & Charts */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <h2 className="text-lg font-semibold mb-4" data-testid="text-section-camera">
                Live Camera Feed
              </h2>
              <CameraFeedComponent camera={mockCamera} />
            </div>

            <div>
              <h2 className="text-lg font-semibold mb-4" data-testid="text-section-trends">
                Parameter Trends
              </h2>
              <SensorChart
                title="pH Level"
                data={mockChartData}
                unit="pH"
                target={7.0}
                min={6.5}
                max={7.5}
                color="hsl(var(--chart-1))"
              />
            </div>
          </div>

          {/* Right Column - Equipment & Alerts */}
          <div className="lg:col-span-3 space-y-6">
            <div>
              <h2 className="text-lg font-semibold mb-4" data-testid="text-section-equipment">
                Equipment Status
              </h2>
              <div className="space-y-4">
                {mockEquipment.map((equipment) => (
                  <EquipmentCard
                    key={equipment.id}
                    equipment={equipment}
                    onToggle={(id, state) => console.log("Toggle", id, state)}
                    onConfigure={(id) => console.log("Configure", id)}
                  />
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-lg font-semibold mb-4" data-testid="text-section-alerts">
                Recent Alerts
              </h2>
              <div className="space-y-3">
                {mockAlerts.map((alert) => (
                  <AlertItem
                    key={alert.id}
                    alert={alert}
                    onResolve={(id) => console.log("Resolve", id)}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
