import type {
  User,
  InsertUser,
  Aquarium,
  InsertAquarium,
  SensorReading,
  InsertSensorReading,
  Equipment,
  InsertEquipment,
  AutomationRule,
  InsertAutomationRule,
  Alert,
  InsertAlert,
  MaintenanceLog,
  InsertMaintenanceLog,
  CameraFeed,
  InsertCameraFeed,
} from "@shared/schema";
import { randomUUID } from "crypto";

// Storage interface for all CRUD operations
export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<User>): Promise<User | undefined>;

  // Aquariums
  getAquarium(id: string): Promise<Aquarium | undefined>;
  getAquariumsByOwnerId(ownerId: string): Promise<Aquarium[]>;
  createAquarium(aquarium: InsertAquarium & { ownerId: string }): Promise<Aquarium>;
  updateAquarium(id: string, aquarium: Partial<Aquarium>): Promise<Aquarium | undefined>;
  deleteAquarium(id: string): Promise<boolean>;

  // Sensor Readings
  getSensorReading(id: string): Promise<SensorReading | undefined>;
  getSensorReadingsByAquarium(aquariumId: string, limit?: number): Promise<SensorReading[]>;
  getSensorReadingsByParameter(
    aquariumId: string,
    parameterName: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<SensorReading[]>;
  createSensorReading(reading: InsertSensorReading): Promise<SensorReading>;
  deleteSensorReadingsByAquarium(aquariumId: string): Promise<number>;

  // Equipment
  getEquipment(id: string): Promise<Equipment | undefined>;
  getEquipmentByAquarium(aquariumId: string): Promise<Equipment[]>;
  createEquipment(equipment: InsertEquipment): Promise<Equipment>;
  updateEquipment(id: string, equipment: Partial<Equipment>): Promise<Equipment | undefined>;
  deleteEquipment(id: string): Promise<boolean>;

  // Automation Rules
  getAutomationRule(id: string): Promise<AutomationRule | undefined>;
  getAutomationRulesByAquarium(aquariumId: string): Promise<AutomationRule[]>;
  createAutomationRule(rule: InsertAutomationRule): Promise<AutomationRule>;
  updateAutomationRule(id: string, rule: Partial<AutomationRule>): Promise<AutomationRule | undefined>;
  deleteAutomationRule(id: string): Promise<boolean>;

  // Alerts
  getAlert(id: string): Promise<Alert | undefined>;
  getAlertsByAquarium(aquariumId: string, resolved?: boolean): Promise<Alert[]>;
  createAlert(alert: InsertAlert): Promise<Alert>;
  updateAlert(id: string, alert: Partial<Alert>): Promise<Alert | undefined>;
  resolveAlert(id: string): Promise<Alert | undefined>;
  deleteAlert(id: string): Promise<boolean>;

  // Maintenance Logs
  getMaintenanceLog(id: string): Promise<MaintenanceLog | undefined>;
  getMaintenanceLogsByAquarium(aquariumId: string, limit?: number): Promise<MaintenanceLog[]>;
  createMaintenanceLog(log: InsertMaintenanceLog): Promise<MaintenanceLog>;
  deleteMaintenanceLog(id: string): Promise<boolean>;

  // Camera Feeds
  getCameraFeed(id: string): Promise<CameraFeed | undefined>;
  getCameraFeedsByAquarium(aquariumId: string): Promise<CameraFeed[]>;
  createCameraFeed(camera: InsertCameraFeed): Promise<CameraFeed>;
  updateCameraFeed(id: string, camera: Partial<CameraFeed>): Promise<CameraFeed | undefined>;
  deleteCameraFeed(id: string): Promise<boolean>;
}

// In-memory storage implementation for development
export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private aquariums: Map<string, Aquarium>;
  private sensorReadings: Map<string, SensorReading>;
  private equipment: Map<string, Equipment>;
  private automationRules: Map<string, AutomationRule>;
  private alerts: Map<string, Alert>;
  private maintenanceLogs: Map<string, MaintenanceLog>;
  private cameraFeeds: Map<string, CameraFeed>;

  constructor() {
    this.users = new Map();
    this.aquariums = new Map();
    this.sensorReadings = new Map();
    this.equipment = new Map();
    this.automationRules = new Map();
    this.alerts = new Map();
    this.maintenanceLogs = new Map();
    this.cameraFeeds = new Map();
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find((user) => user.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find((user) => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      avatarUrl: null,
      subscriptionTier: "free",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, userData: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updated = { ...user, ...userData, updatedAt: new Date() };
    this.users.set(id, updated);
    return updated;
  }

  // Aquariums
  async getAquarium(id: string): Promise<Aquarium | undefined> {
    return this.aquariums.get(id);
  }

  async getAquariumsByOwnerId(ownerId: string): Promise<Aquarium[]> {
    return Array.from(this.aquariums.values()).filter((aquarium) => aquarium.ownerId === ownerId);
  }

  async createAquarium(insertAquarium: InsertAquarium & { ownerId: string }): Promise<Aquarium> {
    const id = randomUUID();
    const aquarium: Aquarium = {
      ...insertAquarium,
      id,
      imageUrl: null,
      status: "active",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.aquariums.set(id, aquarium);
    return aquarium;
  }

  async updateAquarium(id: string, aquariumData: Partial<Aquarium>): Promise<Aquarium | undefined> {
    const aquarium = this.aquariums.get(id);
    if (!aquarium) return undefined;
    const updated = { ...aquarium, ...aquariumData, updatedAt: new Date() };
    this.aquariums.set(id, updated);
    return updated;
  }

  async deleteAquarium(id: string): Promise<boolean> {
    return this.aquariums.delete(id);
  }

  // Sensor Readings
  async getSensorReading(id: string): Promise<SensorReading | undefined> {
    return this.sensorReadings.get(id);
  }

  async getSensorReadingsByAquarium(aquariumId: string, limit: number = 100): Promise<SensorReading[]> {
    return Array.from(this.sensorReadings.values())
      .filter((reading) => reading.aquariumId === aquariumId)
      .sort((a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime())
      .slice(0, limit);
  }

  async getSensorReadingsByParameter(
    aquariumId: string,
    parameterName: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<SensorReading[]> {
    return Array.from(this.sensorReadings.values())
      .filter((reading) => {
        if (reading.aquariumId !== aquariumId || reading.parameterName !== parameterName) {
          return false;
        }
        const recordedAt = new Date(reading.recordedAt);
        if (startDate && recordedAt < startDate) return false;
        if (endDate && recordedAt > endDate) return false;
        return true;
      })
      .sort((a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime());
  }

  async createSensorReading(insertReading: InsertSensorReading): Promise<SensorReading> {
    const id = randomUUID();
    const reading: SensorReading = {
      ...insertReading,
      id,
      recordedAt: new Date(),
    };
    this.sensorReadings.set(id, reading);
    return reading;
  }

  async deleteSensorReadingsByAquarium(aquariumId: string): Promise<number> {
    let deleted = 0;
    for (const [id, reading] of this.sensorReadings.entries()) {
      if (reading.aquariumId === aquariumId) {
        this.sensorReadings.delete(id);
        deleted++;
      }
    }
    return deleted;
  }

  // Equipment
  async getEquipment(id: string): Promise<Equipment | undefined> {
    return this.equipment.get(id);
  }

  async getEquipmentByAquarium(aquariumId: string): Promise<Equipment[]> {
    return Array.from(this.equipment.values()).filter((eq) => eq.aquariumId === aquariumId);
  }

  async createEquipment(insertEquipment: InsertEquipment): Promise<Equipment> {
    const id = randomUUID();
    const equipment: Equipment = {
      ...insertEquipment,
      id,
      lastSeen: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.equipment.set(id, equipment);
    return equipment;
  }

  async updateEquipment(id: string, equipmentData: Partial<Equipment>): Promise<Equipment | undefined> {
    const equipment = this.equipment.get(id);
    if (!equipment) return undefined;
    const updated = { ...equipment, ...equipmentData, updatedAt: new Date() };
    this.equipment.set(id, updated);
    return updated;
  }

  async deleteEquipment(id: string): Promise<boolean> {
    return this.equipment.delete(id);
  }

  // Automation Rules
  async getAutomationRule(id: string): Promise<AutomationRule | undefined> {
    return this.automationRules.get(id);
  }

  async getAutomationRulesByAquarium(aquariumId: string): Promise<AutomationRule[]> {
    return Array.from(this.automationRules.values()).filter((rule) => rule.aquariumId === aquariumId);
  }

  async createAutomationRule(insertRule: InsertAutomationRule): Promise<AutomationRule> {
    const id = randomUUID();
    const rule: AutomationRule = {
      ...insertRule,
      id,
      lastTriggered: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.automationRules.set(id, rule);
    return rule;
  }

  async updateAutomationRule(id: string, ruleData: Partial<AutomationRule>): Promise<AutomationRule | undefined> {
    const rule = this.automationRules.get(id);
    if (!rule) return undefined;
    const updated = { ...rule, ...ruleData, updatedAt: new Date() };
    this.automationRules.set(id, updated);
    return updated;
  }

  async deleteAutomationRule(id: string): Promise<boolean> {
    return this.automationRules.delete(id);
  }

  // Alerts
  async getAlert(id: string): Promise<Alert | undefined> {
    return this.alerts.get(id);
  }

  async getAlertsByAquarium(aquariumId: string, resolved?: boolean): Promise<Alert[]> {
    return Array.from(this.alerts.values())
      .filter((alert) => {
        if (alert.aquariumId !== aquariumId) return false;
        if (resolved !== undefined && alert.resolved !== resolved) return false;
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async createAlert(insertAlert: InsertAlert): Promise<Alert> {
    const id = randomUUID();
    const alert: Alert = {
      ...insertAlert,
      id,
      resolvedAt: null,
      createdAt: new Date(),
    };
    this.alerts.set(id, alert);
    return alert;
  }

  async updateAlert(id: string, alertData: Partial<Alert>): Promise<Alert | undefined> {
    const alert = this.alerts.get(id);
    if (!alert) return undefined;
    const updated = { ...alert, ...alertData };
    this.alerts.set(id, updated);
    return updated;
  }

  async resolveAlert(id: string): Promise<Alert | undefined> {
    const alert = this.alerts.get(id);
    if (!alert) return undefined;
    const updated = { ...alert, resolved: true, resolvedAt: new Date() };
    this.alerts.set(id, updated);
    return updated;
  }

  async deleteAlert(id: string): Promise<boolean> {
    return this.alerts.delete(id);
  }

  // Maintenance Logs
  async getMaintenanceLog(id: string): Promise<MaintenanceLog | undefined> {
    return this.maintenanceLogs.get(id);
  }

  async getMaintenanceLogsByAquarium(aquariumId: string, limit: number = 50): Promise<MaintenanceLog[]> {
    return Array.from(this.maintenanceLogs.values())
      .filter((log) => log.aquariumId === aquariumId)
      .sort((a, b) => new Date(b.performedAt).getTime() - new Date(a.performedAt).getTime())
      .slice(0, limit);
  }

  async createMaintenanceLog(insertLog: InsertMaintenanceLog): Promise<MaintenanceLog> {
    const id = randomUUID();
    const log: MaintenanceLog = {
      ...insertLog,
      id,
      performedAt: new Date(),
    };
    this.maintenanceLogs.set(id, log);
    return log;
  }

  async deleteMaintenanceLog(id: string): Promise<boolean> {
    return this.maintenanceLogs.delete(id);
  }

  // Camera Feeds
  async getCameraFeed(id: string): Promise<CameraFeed | undefined> {
    return this.cameraFeeds.get(id);
  }

  async getCameraFeedsByAquarium(aquariumId: string): Promise<CameraFeed[]> {
    return Array.from(this.cameraFeeds.values()).filter((camera) => camera.aquariumId === aquariumId);
  }

  async createCameraFeed(insertCamera: InsertCameraFeed): Promise<CameraFeed> {
    const id = randomUUID();
    const camera: CameraFeed = {
      ...insertCamera,
      id,
      lastSnapshot: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.cameraFeeds.set(id, camera);
    return camera;
  }

  async updateCameraFeed(id: string, cameraData: Partial<CameraFeed>): Promise<CameraFeed | undefined> {
    const camera = this.cameraFeeds.get(id);
    if (!camera) return undefined;
    const updated = { ...camera, ...cameraData, updatedAt: new Date() };
    this.cameraFeeds.set(id, updated);
    return updated;
  }

  async deleteCameraFeed(id: string): Promise<boolean> {
    return this.cameraFeeds.delete(id);
  }
}

export const storage = new MemStorage();
