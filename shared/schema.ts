import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, timestamp, jsonb, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  name: text("name"),
  avatarUrl: text("avatar_url"),
  subscriptionTier: text("subscription_tier").default("free"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Aquariums table
export const aquariums = pgTable("aquariums", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  volumeLiters: decimal("volume_liters", { precision: 8, scale: 2 }),
  type: text("type").notNull(), // freshwater, saltwater, planted, reef
  ownerId: varchar("owner_id").references(() => users.id),
  imageUrl: text("image_url"),
  status: text("status").default("active"), // active, maintenance, inactive
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Sensor readings (time-series data)
export const sensorReadings = pgTable("sensor_readings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  aquariumId: varchar("aquarium_id").references(() => aquariums.id),
  parameterName: text("parameter_name").notNull(), // pH, temperature, tds, dissolved_oxygen, etc.
  value: decimal("value", { precision: 10, scale: 4 }).notNull(),
  unit: text("unit").notNull(), // pH, °C, ppm, mg/L, etc.
  source: text("source").notNull(), // esp32-node-1, manual, calibration
  qualityScore: decimal("quality_score", { precision: 3, scale: 2 }).default("1.0"),
  recordedAt: timestamp("recorded_at").defaultNow(),
});

// Equipment table
export const equipment = pgTable("equipment", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  aquariumId: varchar("aquarium_id").references(() => aquariums.id),
  name: text("name").notNull(),
  type: text("type").notNull(), // pump, co2_solenoid, light, heater, filter, camera
  deviceMac: text("device_mac"),
  configuration: jsonb("configuration"), // device-specific settings
  status: text("status").default("offline"), // online, offline, error, maintenance
  state: text("state").default("off"), // on, off, auto
  lastSeen: timestamp("last_seen"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Automation rules table
export const automationRules = pgTable("automation_rules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  aquariumId: varchar("aquarium_id").references(() => aquariums.id),
  name: text("name").notNull(),
  description: text("description"),
  enabled: boolean("enabled").default(true),
  triggerType: text("trigger_type").notNull(), // threshold, schedule, time
  triggerCondition: jsonb("trigger_condition").notNull(), // { parameter: "pH", operator: "<", value: 6.5 }
  actions: jsonb("actions").notNull(), // [{ equipmentId: "xxx", action: "turn_on", duration: 300 }]
  priority: integer("priority").default(0),
  lastTriggered: timestamp("last_triggered"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Alerts table
export const alerts = pgTable("alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  aquariumId: varchar("aquarium_id").references(() => aquariums.id),
  severity: text("severity").notNull(), // info, warning, critical
  category: text("category").notNull(), // parameter, equipment, system
  title: text("title").notNull(),
  message: text("message").notNull(),
  resolved: boolean("resolved").default(false),
  resolvedAt: timestamp("resolved_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Maintenance logs table
export const maintenanceLogs = pgTable("maintenance_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  aquariumId: varchar("aquarium_id").references(() => aquariums.id),
  userId: varchar("user_id").references(() => users.id),
  taskType: text("task_type").notNull(), // water_change, cleaning, testing, feeding
  description: text("description"),
  parameters: jsonb("parameters"), // { volumeChanged: 20, phBefore: 7.0, phAfter: 7.2 }
  performedAt: timestamp("performed_at").defaultNow(),
});

// Camera feeds table
export const cameraFeeds = pgTable("camera_feeds", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  aquariumId: varchar("aquarium_id").references(() => aquariums.id),
  name: text("name").notNull(),
  position: text("position").notNull(), // main, top_down, macro
  streamUrl: text("stream_url"),
  resolution: text("resolution").default("1080p"),
  status: text("status").default("offline"), // online, offline, recording
  lastSnapshot: text("last_snapshot"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Zod schemas for validation
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  email: true,
  password: true,
  name: true,
}).extend({
  password: z.string().min(8, "Password must be at least 8 characters"),
  email: z.string().email("Invalid email address"),
});

export const insertAquariumSchema = createInsertSchema(aquariums).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  ownerId: true,
});

export const insertSensorReadingSchema = createInsertSchema(sensorReadings).omit({
  id: true,
  recordedAt: true,
});

export const insertEquipmentSchema = createInsertSchema(equipment).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  lastSeen: true,
});

export const insertAutomationRuleSchema = createInsertSchema(automationRules).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  lastTriggered: true,
});

export const insertAlertSchema = createInsertSchema(alerts).omit({
  id: true,
  createdAt: true,
  resolvedAt: true,
});

export const insertMaintenanceLogSchema = createInsertSchema(maintenanceLogs).omit({
  id: true,
  performedAt: true,
});

export const insertCameraFeedSchema = createInsertSchema(cameraFeeds).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// TypeScript types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertAquarium = z.infer<typeof insertAquariumSchema>;
export type Aquarium = typeof aquariums.$inferSelect;

export type InsertSensorReading = z.infer<typeof insertSensorReadingSchema>;
export type SensorReading = typeof sensorReadings.$inferSelect;

export type InsertEquipment = z.infer<typeof insertEquipmentSchema>;
export type Equipment = typeof equipment.$inferSelect;

export type InsertAutomationRule = z.infer<typeof insertAutomationRuleSchema>;
export type AutomationRule = typeof automationRules.$inferSelect;

export type InsertAlert = z.infer<typeof insertAlertSchema>;
export type Alert = typeof alerts.$inferSelect;

export type InsertMaintenanceLog = z.infer<typeof insertMaintenanceLogSchema>;
export type MaintenanceLog = typeof maintenanceLogs.$inferSelect;

export type InsertCameraFeed = z.infer<typeof insertCameraFeedSchema>;
export type CameraFeed = typeof cameraFeeds.$inferSelect;

// Additional types for frontend
export type ParameterStatus = "optimal" | "warning" | "critical";
export type TrendDirection = "rising" | "falling" | "stable";

export interface ParameterReading {
  name: string;
  value: number;
  unit: string;
  status: ParameterStatus;
  trend: TrendDirection;
  target?: number;
  min?: number;
  max?: number;
  lastUpdated: Date;
}

export interface DashboardStats {
  totalTanks: number;
  activeAlerts: number;
  equipmentOnline: number;
  systemHealth: number;
}
