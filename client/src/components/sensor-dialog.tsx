import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertSensorReadingSchema, type InsertSensorReading } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Plus, Loader2 } from "lucide-react";

interface SensorDialogProps {
  aquariumId: string;
  trigger?: React.ReactNode;
  onSuccess?: () => void;
}

const sensorTypes = [
  { name: "pH", unit: "pH" },
  { name: "Temperature", unit: "°C" },
  { name: "TDS", unit: "ppm" },
  { name: "Dissolved Oxygen", unit: "mg/L" },
  { name: "Ammonia", unit: "ppm" },
  { name: "Nitrite", unit: "ppm" },
  { name: "Nitrate", unit: "ppm" },
  { name: "Water Level", unit: "cm" },
];

export function SensorDialog({ aquariumId, trigger, onSuccess }: SensorDialogProps) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm<InsertSensorReading>({
    resolver: zodResolver(insertSensorReadingSchema),
    defaultValues: {
      aquariumId,
      parameterName: "pH",
      value: "7.0",
      unit: "pH",
      source: "manual",
      qualityScore: "1.0",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertSensorReading) => {
      return await apiRequest("POST", "/api/sensors", data);
    },
    onSuccess: () => {
      toast({
        title: "Sensor reading added",
        description: "New sensor reading has been recorded.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/aquariums", aquariumId, "sensors"] });
      form.reset({
        aquariumId,
        parameterName: "pH",
        value: "7.0",
        unit: "pH",
        source: "manual",
        qualityScore: "1.0",
      });
      setOpen(false);
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to add sensor reading",
        description: error.message || "Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertSensorReading) => {
    createMutation.mutate(data);
  };

  const selectedSensor = sensorTypes.find(s => s.name === form.watch("parameterName"));

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button size="sm" data-testid="button-add-sensor">
            <Plus className="w-4 h-4 mr-2" />
            Add Reading
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]" data-testid="dialog-add-sensor">
        <DialogHeader>
          <DialogTitle>Add Sensor Reading</DialogTitle>
          <DialogDescription>
            Manually record a sensor reading for this aquarium.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="parameterName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Parameter</FormLabel>
                  <Select
                    onValueChange={(value) => {
                      field.onChange(value);
                      const sensor = sensorTypes.find(s => s.name === value);
                      if (sensor) {
                        form.setValue("unit", sensor.unit);
                      }
                    }}
                    defaultValue={field.value}
                    data-testid="select-sensor-type"
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select parameter" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {sensorTypes.map((sensor) => (
                        <SelectItem key={sensor.name} value={sensor.name}>
                          {sensor.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    The water parameter to measure
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="value"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Value</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="e.g., 7.0"
                      data-testid="input-sensor-value"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Current reading ({selectedSensor?.unit})
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="source"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Source</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., manual, esp32-node-1"
                      data-testid="input-sensor-source"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Source of this reading (manual, device ID, etc.)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending}
                data-testid="button-submit"
              >
                {createMutation.isPending && (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                )}
                Add Reading
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
