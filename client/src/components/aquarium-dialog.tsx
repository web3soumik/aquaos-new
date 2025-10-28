import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertAquariumSchema, type InsertAquarium } from "@shared/schema";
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

interface AquariumDialogProps {
  trigger?: React.ReactNode;
  onSuccess?: () => void;
}

export function AquariumDialog({ trigger, onSuccess }: AquariumDialogProps) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm<InsertAquarium>({
    resolver: zodResolver(insertAquariumSchema),
    defaultValues: {
      name: "",
      type: "freshwater",
      volumeLiters: "0",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertAquarium) => {
      return await apiRequest("POST", "/api/aquariums", data);
    },
    onSuccess: () => {
      toast({
        title: "Aquarium created",
        description: "Your new aquarium has been added successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/aquariums"] });
      form.reset();
      setOpen(false);
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create aquarium",
        description: error.message || "Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertAquarium) => {
    createMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button data-testid="button-create-aquarium">
            <Plus className="w-4 h-4 mr-2" />
            Create Aquarium
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]" data-testid="dialog-create-aquarium">
        <DialogHeader>
          <DialogTitle>Create New Aquarium</DialogTitle>
          <DialogDescription>
            Add a new aquarium to start monitoring water parameters and equipment.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., Living Room Tank"
                      data-testid="input-aquarium-name"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    A friendly name to identify this aquarium
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Type</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    data-testid="select-aquarium-type"
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select aquarium type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="freshwater">Freshwater</SelectItem>
                      <SelectItem value="saltwater">Saltwater</SelectItem>
                      <SelectItem value="reef">Reef</SelectItem>
                      <SelectItem value="planted">Planted</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    The type of aquarium ecosystem
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="volumeLiters"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Volume (Liters)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="e.g., 200"
                      data-testid="input-aquarium-volume"
                      {...field}
                      value={field.value || ""}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                  </FormControl>
                  <FormDescription>
                    Total water volume in liters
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
                Create Aquarium
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
