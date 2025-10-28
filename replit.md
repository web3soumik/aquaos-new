# AquaOS - Advanced Aquarium Automation System

## Project Overview

AquaOS is a production-ready, open-source aquarium automation platform built with Express.js, MongoDB (currently using in-memory storage), and React. It provides real-time monitoring, intelligent equipment control, and comprehensive automation capabilities for aquariums of all sizes.

## Architecture

### Backend Stack
- **Framework**: Express.js with TypeScript
- **Database**: In-memory storage (MemStorage) - Ready for MongoDB integration
- **Authentication**: JWT tokens with bcrypt password hashing
- **Real-time Communication**: WebSocket (ws package) for live sensor updates
- **Validation**: Zod schemas for type-safe API requests
- **Security**: Helmet, CORS, rate limiting, input validation
- **Logging**: Winston for production-ready logging

### Frontend Stack
- **Framework**: React with TypeScript
- **Routing**: Wouter for client-side routing
- **Styling**: Tailwind CSS with custom aquatic theme
- **UI Components**: Shadcn/ui components
- **Data Visualization**: Recharts for sensor data charts
- **State Management**: TanStack Query (React Query) for server state
- **Forms**: React Hook Form with Zod validation
- **Theme**: Dark/light mode support

## Key Features Implemented

### 1. User Authentication
- Registration and login with bcrypt password hashing
- JWT-based authentication
- Protected routes and API endpoints

### 2. Aquarium Management
- Create, read, update, delete aquariums
- Multi-tank support
- Owner-based access control

### 3. Real-time Sensor Monitoring
- pH, temperature, TDS, dissolved oxygen tracking
- Time-series data storage
- Historical data queries by parameter and date range
- Live WebSocket updates for real-time dashboards

### 4. Equipment Control
- Support for pumps, CO2 solenoids, lights, filters, heaters
- Manual on/off control
- Auto mode with automation rules
- Status monitoring (online/offline/error)
- Last seen timestamps

### 5. Automation System
- Threshold-based triggers (e.g., turn on CO2 when pH > 7.5)
- Schedule-based actions
- Priority-based rule execution
- Enable/disable individual rules

### 6. Alert System
- Severity levels: info, warning, critical
- Categories: parameter, equipment, system
- Alert resolution tracking
- Real-time WebSocket notifications

### 7. Camera Feeds
- Multi-camera support (main, top-down, macro)
- Stream URL configuration
- Resolution settings
- Recording status tracking

### 8. Maintenance Logs
- Track water changes, cleanings, testing, feeding
- Parameter history before/after maintenance
- User attribution

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create new user
- `POST /api/auth/login` - Login and get JWT token
- `GET /api/auth/me` - Get current user info

### Aquariums
- `GET /api/aquariums` - List user's aquariums
- `GET /api/aquariums/:id` - Get single aquarium
- `POST /api/aquariums` - Create aquarium
- `PATCH /api/aquariums/:id` - Update aquarium
- `DELETE /api/aquariums/:id` - Delete aquarium

### Sensors
- `GET /api/aquariums/:aquariumId/sensors` - Get recent sensor readings
- `GET /api/aquariums/:aquariumId/sensors/:parameter` - Get readings for specific parameter
- `POST /api/sensors/readings` - Create sensor reading (from ESP32 nodes)

### Equipment
- `GET /api/aquariums/:aquariumId/equipment` - List equipment
- `POST /api/equipment` - Create equipment
- `PATCH /api/equipment/:id` - Update equipment
- `POST /api/equipment/:id/control` - Control equipment (on/off/auto)
- `DELETE /api/equipment/:id` - Delete equipment

### Automation
- `GET /api/aquariums/:aquariumId/automation` - List automation rules
- `POST /api/automation` - Create automation rule
- `PATCH /api/automation/:id` - Update rule
- `DELETE /api/automation/:id` - Delete rule

### Alerts
- `GET /api/aquariums/:aquariumId/alerts` - List alerts
- `POST /api/alerts` - Create alert
- `PATCH /api/alerts/:id/resolve` - Resolve alert

### Cameras
- `GET /api/aquariums/:aquariumId/cameras` - List camera feeds
- `POST /api/cameras` - Create camera feed
- `PATCH /api/cameras/:id` - Update camera feed

### Maintenance
- `GET /api/aquariums/:aquariumId/maintenance` - List maintenance logs
- `POST /api/maintenance` - Create maintenance log

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics

## WebSocket Events

The system broadcasts the following events via WebSocket:
- `sensor:reading` - New sensor reading
- `equipment:created/updated/deleted/control` - Equipment changes
- `automation:created/updated/deleted` - Automation rule changes
- `alert:created/resolved` - Alert updates
- `aquarium:created/updated/deleted` - Aquarium changes
- `camera:created/updated` - Camera feed changes
- `maintenance:created` - New maintenance log

WebSocket connection: `ws://localhost:5000/ws` (development)

## Data Models

### User
- id, username, email, password (hashed), name, avatarUrl, subscriptionTier

### Aquarium
- id, name, volumeLiters, type, ownerId, imageUrl, status

### SensorReading
- id, aquariumId, parameterName, value, unit, source, qualityScore, recordedAt

### Equipment
- id, aquariumId, name, type, deviceMac, configuration, status, state, lastSeen

### AutomationRule
- id, aquariumId, name, description, enabled, triggerType, triggerCondition, actions, priority

### Alert
- id, aquariumId, severity, category, title, message, resolved, resolvedAt

### CameraFeed
- id, aquariumId, name, position, streamUrl, resolution, status

### MaintenanceLog
- id, aquariumId, userId, taskType, description, parameters, performedAt

## Environment Variables

See `.env.example` for configuration options.

## Security Features

1. **Authentication**: JWT tokens with secure password hashing (bcrypt, 10 rounds)
2. **Authorization**: Owner-based access control on all resources
3. **Rate Limiting**: 100 requests per 15 minutes per IP on API routes
4. **Input Validation**: Zod schemas validate all request bodies
5. **Security Headers**: Helmet middleware for HTTP security headers
6. **CORS**: Configurable cross-origin resource sharing
7. **Error Handling**: Comprehensive error handling with safe error messages

## Frontend Components

- **MetricCard**: Display sensor readings with status indicators and trends
- **EquipmentCard**: Equipment control with on/off switches
- **CameraFeed**: Live camera feed display with controls
- **AlertItem**: Alert notifications with severity indicators
- **SensorChart**: Time-series charts for parameter visualization
- **Dashboard**: Main overview page with all metrics
- **Login**: Authentication page

## Development Status

### Completed ✅
- Complete backend API with all CRUD operations
- User authentication and authorization
- Real-time WebSocket communication
- Comprehensive data models and validation
- Production-ready middleware (security, logging, error handling)
- Beautiful, responsive frontend UI
- Dark/light theme support
- All core components implemented

### Next Steps (Future Enhancements)
- MongoDB integration (replace MemStorage)
- MQTT broker for ESP32 sensor nodes
- AI/ML models for predictive analytics
- Computer vision integration for camera feeds
- Advanced automation engine with reinforcement learning
- Mobile app (React Native)
- Email/SMS notifications
- Multi-user collaboration features
- Data export and reporting

## Design Guidelines

The application follows professional dashboard design principles:
- Material Design 3 with aquatic theming
- Inter font for UI, JetBrains Mono for data/metrics
- Consistent spacing (2, 4, 6, 8 units)
- Status-first design with clear visual hierarchy
- Real-time updates without visual disruption
- Professional precision for equipment controls
- Responsive design (mobile, tablet, desktop)

## Project Structure

```
.
├── client/              # Frontend React application
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── pages/       # Route pages
│   │   ├── lib/         # Utilities and helpers
│   │   └── hooks/       # Custom React hooks
│   └── index.html
├── server/              # Backend Express application
│   ├── middleware/      # Authentication, error handling
│   ├── utils/           # Logger, validation helpers
│   ├── routes.ts        # API routes and WebSocket setup
│   ├── storage.ts       # Data storage interface
│   └── index.ts         # Server entry point
├── shared/              # Shared types and schemas
│   └── schema.ts        # Zod schemas and TypeScript types
└── package.json
```

## Running the Application

1. Install dependencies: `npm install` (already done)
2. Start the development server: `npm run dev`
3. Access the application at `http://localhost:5000`
4. Default credentials: Create a new account via the registration page

## Testing

The application includes comprehensive test IDs on all interactive elements for e2e testing with Playwright.

## License

GNU GPL v3.0 - Open source aquarium automation for everyone.
