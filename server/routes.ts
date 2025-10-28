import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import bcrypt from "bcrypt";
import { storage } from "./storage";
import { logger } from "./utils/logger";
import { validateBody } from "./utils/validation";
import { generateToken, authenticateToken, type AuthRequest } from "./middleware/auth";
import { ApiError } from "./middleware/errorHandler";
import {
  insertUserSchema,
  insertAquariumSchema,
  insertSensorReadingSchema,
  insertEquipmentSchema,
  insertAutomationRuleSchema,
  insertAlertSchema,
  insertMaintenanceLogSchema,
  insertCameraFeedSchema,
} from "@shared/schema";
import { z } from "zod";

const SALT_ROUNDS = 10;

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // WebSocket server for real-time updates
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  // WebSocket connections map
  const wsConnections = new Map<string, WebSocket>();

  wss.on('connection', (ws: WebSocket) => {
    const clientId = Math.random().toString(36).substring(7);
    wsConnections.set(clientId, ws);
    logger.info(`WebSocket client connected: ${clientId}`);

    ws.on('message', (message: string) => {
      try {
        const data = JSON.parse(message.toString());
        logger.info('WebSocket message received:', data);
        // Handle client messages here
      } catch (error) {
        logger.error('WebSocket message error:', error);
      }
    });

    ws.on('close', () => {
      wsConnections.delete(clientId);
      logger.info(`WebSocket client disconnected: ${clientId}`);
    });

    ws.on('error', (error) => {
      logger.error('WebSocket error:', error);
      wsConnections.delete(clientId);
    });
  });

  // Broadcast function for real-time updates
  function broadcast(event: string, data: any) {
    const message = JSON.stringify({ event, data });
    wsConnections.forEach((ws) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(message);
      }
    });
  }

  // ===== Authentication Routes =====
  
  // Register new user
  app.post("/api/auth/register", validateBody(insertUserSchema), async (req, res, next) => {
    try {
      const { username, email, password, name } = req.body;

      // Check if user already exists
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        throw new ApiError(400, "Username already exists");
      }

      const existingEmail = await storage.getUserByEmail(email);
      if (existingEmail) {
        throw new ApiError(400, "Email already exists");
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

      // Create user
      const user = await storage.createUser({
        username,
        email,
        password: hashedPassword,
        name,
      });

      logger.info(`User registered: ${user.username}`);
      res.status(201).json({
        message: "User created successfully",
        userId: user.id,
      });
    } catch (error) {
      next(error);
    }
  });

  // Login
  app.post("/api/auth/login", async (req, res, next) => {
    try {
      const { username, password } = req.body;

      const user = await storage.getUserByUsername(username);
      if (!user) {
        throw new ApiError(401, "Invalid credentials");
      }

      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        throw new ApiError(401, "Invalid credentials");
      }

      const token = generateToken(user);

      logger.info(`User logged in: ${user.username}`);
      res.json({
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          name: user.name,
        },
      });
    } catch (error) {
      next(error);
    }
  });

  // Get current user
  app.get("/api/auth/me", authenticateToken, async (req: AuthRequest, res, next) => {
    try {
      const user = await storage.getUser(req.user!.id);
      if (!user) {
        throw new ApiError(404, "User not found");
      }

      res.json({
        id: user.id,
        username: user.username,
        email: user.email,
        name: user.name,
        avatarUrl: user.avatarUrl,
      });
    } catch (error) {
      next(error);
    }
  });

  // ===== Aquarium Routes =====

  // Get all aquariums for current user
  app.get("/api/aquariums", authenticateToken, async (req: AuthRequest, res, next) => {
    try {
      const aquariums = await storage.getAquariumsByOwnerId(req.user!.id);
      res.json(aquariums);
    } catch (error) {
      next(error);
    }
  });

  // Get single aquarium
  app.get("/api/aquariums/:id", authenticateToken, async (req: AuthRequest, res, next) => {
    try {
      const aquarium = await storage.getAquarium(req.params.id);
      if (!aquarium) {
        throw new ApiError(404, "Aquarium not found");
      }
      if (aquarium.ownerId !== req.user!.id) {
        throw new ApiError(403, "Access denied");
      }
      res.json(aquarium);
    } catch (error) {
      next(error);
    }
  });

  // Create aquarium
  app.post("/api/aquariums", authenticateToken, validateBody(insertAquariumSchema), async (req: AuthRequest, res, next) => {
    try {
      const aquarium = await storage.createAquarium({
        ...req.body,
        ownerId: req.user!.id,
      });
      logger.info(`Aquarium created: ${aquarium.id}`);
      broadcast('aquarium:created', aquarium);
      res.status(201).json(aquarium);
    } catch (error) {
      next(error);
    }
  });

  // Update aquarium
  app.patch("/api/aquariums/:id", authenticateToken, async (req: AuthRequest, res, next) => {
    try {
      const aquarium = await storage.getAquarium(req.params.id);
      if (!aquarium) {
        throw new ApiError(404, "Aquarium not found");
      }
      if (aquarium.ownerId !== req.user!.id) {
        throw new ApiError(403, "Access denied");
      }

      const updated = await storage.updateAquarium(req.params.id, req.body);
      broadcast('aquarium:updated', updated);
      res.json(updated);
    } catch (error) {
      next(error);
    }
  });

  // Delete aquarium
  app.delete("/api/aquariums/:id", authenticateToken, async (req: AuthRequest, res, next) => {
    try {
      const aquarium = await storage.getAquarium(req.params.id);
      if (!aquarium) {
        throw new ApiError(404, "Aquarium not found");
      }
      if (aquarium.ownerId !== req.user!.id) {
        throw new ApiError(403, "Access denied");
      }

      await storage.deleteAquarium(req.params.id);
      broadcast('aquarium:deleted', { id: req.params.id });
      res.json({ message: "Aquarium deleted successfully" });
    } catch (error) {
      next(error);
    }
  });

  // ===== Sensor Readings Routes =====

  // Get sensor readings for aquarium
  app.get("/api/aquariums/:aquariumId/sensors", authenticateToken, async (req: AuthRequest, res, next) => {
    try {
      const aquarium = await storage.getAquarium(req.params.aquariumId);
      if (!aquarium || aquarium.ownerId !== req.user!.id) {
        throw new ApiError(404, "Aquarium not found");
      }

      const limit = req.query.limit ? parseInt(req.query.limit as string) : 100;
      const readings = await storage.getSensorReadingsByAquarium(req.params.aquariumId, limit);
      res.json(readings);
    } catch (error) {
      next(error);
    }
  });

  // Get sensor readings by parameter
  app.get("/api/aquariums/:aquariumId/sensors/:parameter", authenticateToken, async (req: AuthRequest, res, next) => {
    try {
      const aquarium = await storage.getAquarium(req.params.aquariumId);
      if (!aquarium || aquarium.ownerId !== req.user!.id) {
        throw new ApiError(404, "Aquarium not found");
      }

      const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
      const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;

      const readings = await storage.getSensorReadingsByParameter(
        req.params.aquariumId,
        req.params.parameter,
        startDate,
        endDate
      );
      res.json(readings);
    } catch (error) {
      next(error);
    }
  });

  // Create sensor reading (usually from ESP32 nodes)
  app.post("/api/sensors/readings", validateBody(insertSensorReadingSchema), async (req, res, next) => {
    try {
      const reading = await storage.createSensorReading(req.body);
      broadcast('sensor:reading', reading);
      res.status(201).json(reading);
    } catch (error) {
      next(error);
    }
  });

  // ===== Equipment Routes =====

  // Get equipment for aquarium
  app.get("/api/aquariums/:aquariumId/equipment", authenticateToken, async (req: AuthRequest, res, next) => {
    try {
      const aquarium = await storage.getAquarium(req.params.aquariumId);
      if (!aquarium || aquarium.ownerId !== req.user!.id) {
        throw new ApiError(404, "Aquarium not found");
      }

      const equipment = await storage.getEquipmentByAquarium(req.params.aquariumId);
      res.json(equipment);
    } catch (error) {
      next(error);
    }
  });

  // Create equipment
  app.post("/api/equipment", authenticateToken, validateBody(insertEquipmentSchema), async (req: AuthRequest, res, next) => {
    try {
      const aquarium = await storage.getAquarium(req.body.aquariumId);
      if (!aquarium || aquarium.ownerId !== req.user!.id) {
        throw new ApiError(404, "Aquarium not found");
      }

      const equipment = await storage.createEquipment(req.body);
      broadcast('equipment:created', equipment);
      res.status(201).json(equipment);
    } catch (error) {
      next(error);
    }
  });

  // Update equipment
  app.patch("/api/equipment/:id", authenticateToken, async (req: AuthRequest, res, next) => {
    try {
      const equipment = await storage.getEquipment(req.params.id);
      if (!equipment) {
        throw new ApiError(404, "Equipment not found");
      }

      const aquarium = await storage.getAquarium(equipment.aquariumId);
      if (!aquarium || aquarium.ownerId !== req.user!.id) {
        throw new ApiError(403, "Access denied");
      }

      const updated = await storage.updateEquipment(req.params.id, req.body);
      broadcast('equipment:updated', updated);
      res.json(updated);
    } catch (error) {
      next(error);
    }
  });

  // Control equipment (turn on/off)
  app.post("/api/equipment/:id/control", authenticateToken, async (req: AuthRequest, res, next) => {
    try {
      const { state } = req.body;
      if (!['on', 'off', 'auto'].includes(state)) {
        throw new ApiError(400, "Invalid state. Must be 'on', 'off', or 'auto'");
      }

      const equipment = await storage.getEquipment(req.params.id);
      if (!equipment) {
        throw new ApiError(404, "Equipment not found");
      }

      const aquarium = await storage.getAquarium(equipment.aquariumId);
      if (!aquarium || aquarium.ownerId !== req.user!.id) {
        throw new ApiError(403, "Access denied");
      }

      const updated = await storage.updateEquipment(req.params.id, { state });
      logger.info(`Equipment ${equipment.name} set to ${state}`);
      broadcast('equipment:control', updated);
      res.json(updated);
    } catch (error) {
      next(error);
    }
  });

  // Delete equipment
  app.delete("/api/equipment/:id", authenticateToken, async (req: AuthRequest, res, next) => {
    try {
      const equipment = await storage.getEquipment(req.params.id);
      if (!equipment) {
        throw new ApiError(404, "Equipment not found");
      }

      const aquarium = await storage.getAquarium(equipment.aquariumId);
      if (!aquarium || aquarium.ownerId !== req.user!.id) {
        throw new ApiError(403, "Access denied");
      }

      await storage.deleteEquipment(req.params.id);
      broadcast('equipment:deleted', { id: req.params.id });
      res.json({ message: "Equipment deleted successfully" });
    } catch (error) {
      next(error);
    }
  });

  // ===== Automation Rules Routes =====

  // Get automation rules for aquarium
  app.get("/api/aquariums/:aquariumId/automation", authenticateToken, async (req: AuthRequest, res, next) => {
    try {
      const aquarium = await storage.getAquarium(req.params.aquariumId);
      if (!aquarium || aquarium.ownerId !== req.user!.id) {
        throw new ApiError(404, "Aquarium not found");
      }

      const rules = await storage.getAutomationRulesByAquarium(req.params.aquariumId);
      res.json(rules);
    } catch (error) {
      next(error);
    }
  });

  // Create automation rule
  app.post("/api/automation", authenticateToken, validateBody(insertAutomationRuleSchema), async (req: AuthRequest, res, next) => {
    try {
      const aquarium = await storage.getAquarium(req.body.aquariumId);
      if (!aquarium || aquarium.ownerId !== req.user!.id) {
        throw new ApiError(404, "Aquarium not found");
      }

      const rule = await storage.createAutomationRule(req.body);
      broadcast('automation:created', rule);
      res.status(201).json(rule);
    } catch (error) {
      next(error);
    }
  });

  // Update automation rule
  app.patch("/api/automation/:id", authenticateToken, async (req: AuthRequest, res, next) => {
    try {
      const rule = await storage.getAutomationRule(req.params.id);
      if (!rule) {
        throw new ApiError(404, "Automation rule not found");
      }

      const aquarium = await storage.getAquarium(rule.aquariumId);
      if (!aquarium || aquarium.ownerId !== req.user!.id) {
        throw new ApiError(403, "Access denied");
      }

      const updated = await storage.updateAutomationRule(req.params.id, req.body);
      broadcast('automation:updated', updated);
      res.json(updated);
    } catch (error) {
      next(error);
    }
  });

  // Delete automation rule
  app.delete("/api/automation/:id", authenticateToken, async (req: AuthRequest, res, next) => {
    try {
      const rule = await storage.getAutomationRule(req.params.id);
      if (!rule) {
        throw new ApiError(404, "Automation rule not found");
      }

      const aquarium = await storage.getAquarium(rule.aquariumId);
      if (!aquarium || aquarium.ownerId !== req.user!.id) {
        throw new ApiError(403, "Access denied");
      }

      await storage.deleteAutomationRule(req.params.id);
      broadcast('automation:deleted', { id: req.params.id });
      res.json({ message: "Automation rule deleted successfully" });
    } catch (error) {
      next(error);
    }
  });

  // ===== Alerts Routes =====

  // Get alerts for aquarium
  app.get("/api/aquariums/:aquariumId/alerts", authenticateToken, async (req: AuthRequest, res, next) => {
    try {
      const aquarium = await storage.getAquarium(req.params.aquariumId);
      if (!aquarium || aquarium.ownerId !== req.user!.id) {
        throw new ApiError(404, "Aquarium not found");
      }

      const resolved = req.query.resolved === 'true' ? true : req.query.resolved === 'false' ? false : undefined;
      const alerts = await storage.getAlertsByAquarium(req.params.aquariumId, resolved);
      res.json(alerts);
    } catch (error) {
      next(error);
    }
  });

  // Create alert
  app.post("/api/alerts", validateBody(insertAlertSchema), async (req, res, next) => {
    try {
      const alert = await storage.createAlert(req.body);
      broadcast('alert:created', alert);
      res.status(201).json(alert);
    } catch (error) {
      next(error);
    }
  });

  // Resolve alert
  app.patch("/api/alerts/:id/resolve", authenticateToken, async (req: AuthRequest, res, next) => {
    try {
      const alert = await storage.getAlert(req.params.id);
      if (!alert) {
        throw new ApiError(404, "Alert not found");
      }

      const aquarium = await storage.getAquarium(alert.aquariumId);
      if (!aquarium || aquarium.ownerId !== req.user!.id) {
        throw new ApiError(403, "Access denied");
      }

      const resolved = await storage.resolveAlert(req.params.id);
      broadcast('alert:resolved', resolved);
      res.json(resolved);
    } catch (error) {
      next(error);
    }
  });

  // ===== Camera Feeds Routes =====

  // Get camera feeds for aquarium
  app.get("/api/aquariums/:aquariumId/cameras", authenticateToken, async (req: AuthRequest, res, next) => {
    try {
      const aquarium = await storage.getAquarium(req.params.aquariumId);
      if (!aquarium || aquarium.ownerId !== req.user!.id) {
        throw new ApiError(404, "Aquarium not found");
      }

      const cameras = await storage.getCameraFeedsByAquarium(req.params.aquariumId);
      res.json(cameras);
    } catch (error) {
      next(error);
    }
  });

  // Create camera feed
  app.post("/api/cameras", authenticateToken, validateBody(insertCameraFeedSchema), async (req: AuthRequest, res, next) => {
    try {
      const aquarium = await storage.getAquarium(req.body.aquariumId);
      if (!aquarium || aquarium.ownerId !== req.user!.id) {
        throw new ApiError(404, "Aquarium not found");
      }

      const camera = await storage.createCameraFeed(req.body);
      broadcast('camera:created', camera);
      res.status(201).json(camera);
    } catch (error) {
      next(error);
    }
  });

  // Update camera feed
  app.patch("/api/cameras/:id", authenticateToken, async (req: AuthRequest, res, next) => {
    try {
      const camera = await storage.getCameraFeed(req.params.id);
      if (!camera) {
        throw new ApiError(404, "Camera feed not found");
      }

      const aquarium = await storage.getAquarium(camera.aquariumId);
      if (!aquarium || aquarium.ownerId !== req.user!.id) {
        throw new ApiError(403, "Access denied");
      }

      const updated = await storage.updateCameraFeed(req.params.id, req.body);
      broadcast('camera:updated', updated);
      res.json(updated);
    } catch (error) {
      next(error);
    }
  });

  // ===== Maintenance Logs Routes =====

  // Get maintenance logs for aquarium
  app.get("/api/aquariums/:aquariumId/maintenance", authenticateToken, async (req: AuthRequest, res, next) => {
    try {
      const aquarium = await storage.getAquarium(req.params.aquariumId);
      if (!aquarium || aquarium.ownerId !== req.user!.id) {
        throw new ApiError(404, "Aquarium not found");
      }

      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const logs = await storage.getMaintenanceLogsByAquarium(req.params.aquariumId, limit);
      res.json(logs);
    } catch (error) {
      next(error);
    }
  });

  // Create maintenance log
  app.post("/api/maintenance", authenticateToken, validateBody(insertMaintenanceLogSchema), async (req: AuthRequest, res, next) => {
    try {
      const aquarium = await storage.getAquarium(req.body.aquariumId);
      if (!aquarium || aquarium.ownerId !== req.user!.id) {
        throw new ApiError(404, "Aquarium not found");
      }

      const log = await storage.createMaintenanceLog({
        ...req.body,
        userId: req.user!.id,
      });
      broadcast('maintenance:created', log);
      res.status(201).json(log);
    } catch (error) {
      next(error);
    }
  });

  // ===== Dashboard Stats Route =====

  app.get("/api/dashboard/stats", authenticateToken, async (req: AuthRequest, res, next) => {
    try {
      const aquariums = await storage.getAquariumsByOwnerId(req.user!.id);
      
      let activeAlerts = 0;
      let equipmentOnline = 0;
      
      for (const aquarium of aquariums) {
        const alerts = await storage.getAlertsByAquarium(aquarium.id, false);
        activeAlerts += alerts.length;
        
        const equipment = await storage.getEquipmentByAquarium(aquarium.id);
        equipmentOnline += equipment.filter(eq => eq.status === 'online').length;
      }

      res.json({
        totalTanks: aquariums.length,
        activeAlerts,
        equipmentOnline,
        systemHealth: equipmentOnline > 0 ? Math.round((equipmentOnline / (equipmentOnline + 1)) * 100) : 100,
      });
    } catch (error) {
      next(error);
    }
  });

  logger.info("API routes registered successfully");

  return httpServer;
}
