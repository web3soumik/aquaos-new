# AquaOS Design Guidelines
**Production-Ready Aquarium Automation Dashboard**

## Design Approach: Design System Foundation

**Selected System**: Material Design 3 with custom aquatic theming
**Rationale**: AquaOS is a data-intensive monitoring and control platform requiring clear information hierarchy, real-time data displays, and precise equipment controls. Material Design provides the robust component library needed for complex dashboards while allowing customization for the aquatic domain.

**Key Design Principles**:
1. **Clarity Over Decoration**: Information density balanced with readability
2. **Status-First Design**: Critical alerts and system health immediately visible
3. **Professional Precision**: Equipment controls require deliberate interactions
4. **Real-time Responsiveness**: Live data updates without visual disruption

---

## Core Design Elements

### A. Typography System

**Font Families**:
- **Primary**: Inter (UI, data displays, controls) - via Google Fonts
- **Monospace**: JetBrains Mono (sensor readings, timestamps, technical data) - via Google Fonts

**Type Scale**:
- **Display**: 2.5rem/600 - Dashboard section headers
- **Headline**: 1.75rem/600 - Card titles, major metrics
- **Title**: 1.25rem/500 - Subsection headers
- **Body Large**: 1rem/400 - Primary content, descriptions
- **Body**: 0.875rem/400 - Secondary text, labels
- **Caption**: 0.75rem/400 - Metadata, timestamps
- **Monospace Data**: 1.125rem/500 - Sensor readings (pH 7.2, 78.5°F)

---

### B. Layout System

**Spacing Primitives**: Tailwind units of 2, 4, 6, and 8 (p-2, m-4, gap-6, py-8)

**Dashboard Grid Structure**:
- Main container: `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`
- Card spacing: `gap-6` for desktop, `gap-4` for mobile
- Section padding: `py-8` for major sections, `py-6` for subsections

**Layout Patterns**:

1. **Dashboard Overview** (grid-based):
   - 3-column grid on desktop: `grid grid-cols-1 lg:grid-cols-3 gap-6`
   - Critical metrics cards: Full-width status banner at top
   - Sensor data: 2-column layout with live graphs
   - Camera feeds: Mixed sizes (1/3 grid for multiple angles, 2/3 for primary view)

2. **Equipment Control Panel**:
   - Left sidebar (256px): Equipment list and status
   - Main area: Control interface with safety confirmations
   - Right panel (320px): Recent activity log

3. **Data Analysis View**:
   - Top: Time range selector and export controls
   - Main: Full-width time-series charts
   - Bottom: Statistical summary cards in 4-column grid

---

### C. Component Library

**Navigation**:
- **Top Navigation Bar**: Fixed header with logo, tank selector dropdown, system status indicators, user profile
- **Sidebar Navigation**: Collapsible menu with icons (Heroicons) - Dashboard, Sensors, Equipment, Automation, Analytics, Settings
- **Breadcrumbs**: For multi-level navigation (Dashboard > Tank 1 > pH Sensors)

**Data Display Components**:

1. **Metric Cards** (Critical Sensor Readings):
   - Large monospace reading (pH: 7.2, Temp: 78.5°F)
   - Small trend indicator (↑ 0.2 in 24h)
   - Sparkline mini-chart showing last 6 hours
   - Status badge (Optimal / Warning / Critical)
   - Card size: Consistent height, flexible width

2. **Time-Series Charts**:
   - Chart.js or Recharts for real-time data visualization
   - Multi-line graphs for comparing parameters
   - Interactive tooltips showing precise values
   - Zoom/pan controls for historical analysis
   - Export button for data download

3. **Equipment Status Cards**:
   - Equipment icon (from Heroicons)
   - Name and current state (ON/OFF, AUTO)
   - Manual control toggle switch
   - Last action timestamp
   - Override warning indicators

4. **Camera Feed Display**:
   - Live video stream container with aspect ratio preservation
   - Overlay controls: Fullscreen, snapshot, recording
   - AI detection overlays (fish tracking, algae detection) as semi-transparent bounding boxes
   - Timestamp overlay in corner
   - Quality selector (720p/1080p)

**Forms & Controls**:

1. **Equipment Control Switches**:
   - Large toggle switches with clear ON/OFF labels
   - Confirmation modal for critical actions (CO2 solenoid)
   - Disabled state when automation is active
   - Visual feedback during state transitions

2. **Parameter Threshold Settings**:
   - Dual range sliders for min/max values
   - Current reading indicator on slider
   - Input fields for precise entry
   - Warning zone visualization (yellow/red ranges)

3. **Automation Rule Builder**:
   - Card-based rule display
   - Trigger conditions: Dropdown selectors + threshold inputs
   - Action configuration: Equipment selection + parameters
   - Schedule picker: Visual weekly calendar grid
   - Enable/disable toggle per rule

**Overlays & Modals**:

1. **Alert Notifications**:
   - Toast messages (top-right): Auto-dismiss for info, persistent for warnings/errors
   - Alert banner (top of dashboard): Critical system alerts
   - Notification center: Dropdown panel with history

2. **Confirmation Dialogs**:
   - Modal overlay for destructive actions
   - Clear action description
   - Two-button layout: Cancel (secondary) / Confirm (primary danger)

3. **Setup Wizards**:
   - Multi-step progress indicator
   - Step-by-step forms with validation
   - Summary screen before final save

**Data Tables**:
- Sortable columns (sensor history, maintenance logs)
- Pagination controls
- Row actions: View details, export, delete
- Responsive: Cards on mobile, table on desktop

---

### D. Responsive Behavior

**Breakpoints**:
- Mobile: < 768px (single column, stacked cards)
- Tablet: 768px - 1024px (2-column grids, collapsible sidebar)
- Desktop: > 1024px (full 3-column layouts, persistent sidebar)

**Mobile-Specific Adaptations**:
- Bottom tab navigation replacing sidebar
- Swipeable camera feed carousel
- Simplified metric cards (stacked layout)
- Floating action button for quick equipment control

---

### E. Real-Time & Interactive Elements

**Live Data Updates**:
- Smooth value transitions (no jarring jumps)
- Pulsing indicator dot for active monitoring
- Chart animations as new data arrives
- WebSocket connection status indicator

**Micro-interactions**:
- Button press feedback (subtle scale transform)
- Switch toggle smooth animation (200ms ease)
- Card hover elevation increase
- Loading skeletons for data fetching

---

## Images & Visual Assets

**Required Images**:

1. **Dashboard Hero Section** (Not applicable - utility-first design, no marketing hero)
   
2. **Camera Feed Placeholders**:
   - Location: Main dashboard grid, equipment monitoring panels
   - Description: Live aquarium footage showing tank, fish, plants
   - Treatment: 16:9 aspect ratio containers, rounded corners (rounded-lg), border for definition

3. **Equipment Icons**:
   - Source: Heroicons library (solid variant)
   - Usage: Pumps, sensors, lighting, CO2 systems
   - Style: Consistent sizing (w-6 h-6 for cards, w-4 h-4 for compact lists)

4. **Status Illustrations** (Optional):
   - Empty state graphics for no data scenarios
   - Success/error state illustrations for setup completion

**No Large Hero Image**: This is a dashboard application focused on functionality. The landing page (if separate from dashboard) would use aquarium imagery, but the main application interface is data-centric.

---

## Accessibility & Interaction Standards

- Minimum touch target: 44x44px for mobile controls
- Focus indicators: 2px solid focus ring with offset
- ARIA labels for all interactive elements
- Keyboard navigation support for all controls
- High contrast mode support for critical alerts
- Screen reader announcements for real-time alerts

---

## Production-Ready Specifications

**Performance**:
- Lazy load camera feeds (load on demand)
- Virtual scrolling for large data tables
- Debounced real-time updates (max 1 update/second for non-critical data)
- Service worker for offline dashboard access

**Consistency**:
- Shared component library across web and mobile
- Design tokens for spacing, typography, elevation
- Documented component usage patterns
- Storybook for component documentation

This design system creates a professional, data-focused interface that prioritizes clarity, real-time monitoring, and precise control while maintaining visual consistency across all application screens.