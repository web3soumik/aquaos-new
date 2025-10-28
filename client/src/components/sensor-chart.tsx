import { Card } from "@/components/ui/card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";

interface SensorChartProps {
  title: string;
  data: Array<{ timestamp: string; value: number }>;
  unit: string;
  target?: number;
  min?: number;
  max?: number;
  color?: string;
}

export function SensorChart({ title, data, unit, target, min, max, color = "hsl(var(--chart-1))" }: SensorChartProps) {
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <Card className="p-6" data-testid={`sensor-chart-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <div className="mb-4">
        <h3 className="text-lg font-semibold" data-testid="text-chart-title">{title}</h3>
        <p className="text-sm text-muted-foreground" data-testid="text-chart-subtitle">
          Last 24 hours
        </p>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis
            dataKey="timestamp"
            tickFormatter={formatTime}
            stroke="hsl(var(--muted-foreground))"
            style={{ fontSize: '12px' }}
          />
          <YAxis
            stroke="hsl(var(--muted-foreground))"
            style={{ fontSize: '12px' }}
            domain={[min || 'auto', max || 'auto']}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(var(--popover))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '6px',
              fontSize: '12px',
            }}
            labelFormatter={formatTime}
            formatter={(value: number) => [`${value.toFixed(2)} ${unit}`, title]}
          />
          {target && (
            <ReferenceLine
              y={target}
              stroke="hsl(var(--primary))"
              strokeDasharray="5 5"
              label={{ value: `Target: ${target}`, position: 'right', fill: 'hsl(var(--primary))' }}
            />
          )}
          {min && (
            <ReferenceLine
              y={min}
              stroke="hsl(var(--destructive))"
              strokeDasharray="3 3"
              opacity={0.5}
            />
          )}
          {max && (
            <ReferenceLine
              y={max}
              stroke="hsl(var(--destructive))"
              strokeDasharray="3 3"
              opacity={0.5}
            />
          )}
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}
