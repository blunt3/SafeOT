# SafeWater OT - Architecture Quick Reference

## System Architecture Diagram

```
┌──────────────────────────────────────────────────────────────┐
│                         BROWSER (React App)                   │
├──────────────────────────────────────────────────────────────┤
│                                                                │
│  Simulation Engine                                             │
│  ├── Tank Level Generation (A, B, C, Inflow)                 │
│  ├── Sensor Value Generation (Flow, Pressure, etc.)          │
│  └── Scenario-Driven Behavior (Normal/Leak/etc.)             │
│           ↓ (1 second intervals)                              │
│                                                                │
│  State Management                                              │
│  ├── scenario: Current simulation mode                        │
│  ├── tanks: {tankA, tankB, tankC, inflow}                    │
│  ├── sensors: {tankLevel, flowRate, pressure, turbidity...}  │
│  ├── alerts: [{id, severity, message, resolved}...]          │
│  ├── history: [SensorReading...]  (last 60 points)           │
│  ├── status: {overall, tankLevel, flowRate, ...}             │
│  └── aiAnalysis: {riskScore, headline, actions, ...}         │
│           ↓                                                    │
│                                                                │
│  AI Intelligence Engine                                        │
│  ├── Risk Score (0-100)                                       │
│  ├── Risk Level (Low/Medium/High)                             │
│  ├── Confidence (Low/Medium/High)                             │
│  ├── Headline Generation                                      │
│  ├── Key Factors (bullet list)                                │
│  ├── Recommended Actions                                      │
│  └── Time-to-Critical Forecast                                │
│           ↓                                                    │
│                                                                │
│  React Components                                              │
│  ├── AIIntelligencePanel (risk score, analysis)               │
│  ├── SensorCards (5 displays)                                 │
│  ├── TankSimulationPanel (3D-like visualization)              │
│  ├── AlertItems (list with action buttons)                    │
│  ├── Charts (Recharts LineChart x2)                           │
│  └── StatusBadges (overall system health)                     │
│                                                                │
└──────────────────────────────────────────────────────────────┘
```

## Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Framework** | React 18.x | UI rendering |
| **Language** | TypeScript 5.3 | Type safety |
| **Build** | Vite 5.x | Dev server + bundling |
| **Charts** | Recharts 2.10.x | Time-series visualization |
| **Styling** | Plain CSS + CSS Variables | Dark theme |
| **Runtime** | Node.js + npm | Dev environment |

## Data Flow (Single Update Cycle)

```
1. setInterval trigger (1 second)
   ↓
2. Tank level generation (momentum-based)
   ├── Tank A: source inflow
   ├── Tank B: distribution
   └── Tank C: most vulnerable
   ↓
3. Sensor value derivation from tanks
   ├── Tank Level from Tank C
   ├── Flow Rate from scenario + inflow
   ├── Pressure from flow + tank levels
   ├── Turbidity from scenario (contamination)
   └── Chlorine from scenario (treatment)
   ↓
4. History update (append new reading, keep last 60)
   ↓
5. setInterval trigger (2 seconds) - Alert cycle
   ├── Check thresholds vs. current sensors
   ├── Generate alerts where violated
   └── Add to alerts array
   ↓
6. useEffect watches [scenario, tanks, sensors, alerts, history]
   ├── computeAIAnalysis(simulationState)
   └── setAiAnalysis(result)
   ↓
7. React re-renders all components
   ├── Charts update (history changed)
   ├── Sensor cards update (sensors changed)
   ├── Alert panel updates (alerts changed)
   ├── AI panel updates (analysis changed)
   └── Status badges update
   ↓
8. Browser displays updated UI
```

## State Management

### Core State Variables

```typescript
// Scenario control
scenario: 'normal' | 'leak' | 'pump-failure' | 'contamination' | 'drought'

// Physical system
tanks: { tankA: number, tankB: number, tankC: number, inflow: number }

// Real-time readings
sensors: {
  timestamp: number,
  tankLevel: number,      // %
  flowRate: number,       // L/min
  pressure: number,       // bar
  turbidity: number,      // NTU
  chlorine: number        // mg/L
}

// Time series
history: SensorReading[]  // Last 60 readings

// Alerts (mutable)
alerts: Array<{
  id: string,
  severity: 'critical' | 'warning' | 'info',
  message: string,
  action: string,
  resolved: boolean       // Key: for status calculation
}>

// Derived health status
status: {
  overall: 'ok' | 'warning' | 'critical',
  tankLevel: 'ok' | 'warning' | 'critical',
  flowRate: 'ok' | 'warning' | 'critical',
  pressure: 'ok' | 'warning' | 'critical',
  turbidity: 'ok' | 'warning' | 'critical',
  chlorine: 'ok' | 'warning' | 'critical'
}

// AI intelligence
aiAnalysis: {
  riskScore: number                    // 0-100
  riskLevel: 'Low' | 'Medium' | 'High'
  confidence: 'Low' | 'Medium' | 'High'
  headline: string
  explanation: string
  keyFactors: string[]
  recommendedActions: string[]
  timeToCriticalMinutes?: number
}
```

## AI Intelligence Engine - Algorithm

### Risk Score Calculation

```
0 points base

Alert Scoring:
+ 40 points if ∃ unresolved critical alert
+ 20 points if ∃ unresolved warning alert

Sensor Scoring:
+ 20 points if turbidity > 4 NTU
+ 10 points if 2 < turbidity ≤ 4 NTU
+ 20 points if chlorine out of [0.4, 1.2] mg/L
+ 10 points if chlorine outside [0.2, 1.5] mg/L

Tank Scoring:
+ 15 points if tankC < 25%
+ 10 points if (tankA < 20% OR tankB < 20%)

Trend Scoring:
+ 15 points if tank drop rate > 5% per cycle

Cap: min(100, riskScore)
```

### Risk Level Mapping

```
riskScore: [0, 25]   → riskLevel = 'Low'   (🟢 Green)
riskScore: [26, 60]  → riskLevel = 'Medium' (🟡 Yellow)
riskScore: [61, 100] → riskLevel = 'High'   (🔴 Red)
```

### Confidence Assessment

```
Base: 'Low'

IF criticalAlerts ≥ 1 OR warningAlerts ≥ 2:
  confidence = 'Medium'

IF (anomalyTypes ≥ 2 AND history.length > 20):
  confidence = 'High'

Where anomalyTypes = count of:
  - turbidity > 2
  - chlorine out of range
  - tankC < 25%
  - rapid tank drop
```

### Output Generation

**Headline** - Context-aware based on scenario + riskLevel:
```
Normal Low       → "System operating within normal parameters."
Normal Medium    → "Minor variations detected in system readings."
Normal High      → "Multiple system anomalies detected."
Leak High        → "High risk of distribution leak detected."
Pump Fail        → "Pump failure scenario detected."
Contamination    → "Water quality anomaly detected."
Drought          → "Drought scenario: prolonged low inflow detected."
```

**Key Factors** - Dynamically constructed from state:
```
- Tank C level: 42.3%
- Rapid tank level decline detected
- Inflow/outflow imbalance observed
- Critical tank alert active
- ⚠ Tank C may reach critical level in ~45 minutes
```

**Recommended Actions** - Scenario-specific guidance:
```
Leak: [inspect pipeline, check leaks, reduce flow, isolate sections]
Pump: [verify power, inspect pump, prepare rationing, activate backup]
Contamination: [sample water, notify health, stop distribution, increase chlorine]
Drought: [monitor inflow, prepare supplies, ration water, reduce usage]
Normal: [continue operation, monitor weekly]
```

**Time-to-Critical** - Linear trend forecast:
```
IF tankC_dropRate > 0.5%/reading AND tankC < 50%:
  readingsToThreshold = (currentLevel - 20%) / dropRate
  minutesToCritical = readingsToThreshold × 2 seconds
  IF minutesToCritical ∈ (0, 120):
    display("~" + minutesToCritical + " minutes")
```

## Components

### App (Main Container)
- Size: ~1400 lines
- Responsibilities: State management, simulation loop, component orchestration
- Update Frequency: Every 1-2 seconds

### SensorCard (Display)
- Shows: Single sensor value + unit + status badge
- Updates: When sensor value changes
- Interactive: No

### AlertItem (Interactive)
- Shows: Alert message + severity + timestamp + action
- Updates: When alerts change
- Interactive: "Take Action & Close" button triggers resolveAlert()

### TankSimulationPanel (Visualization)
- Shows: 3-tank distribution system with flow animation
- Updates: When tank levels change
- Interactive: No (display only)

### AIIntelligencePanel (Intelligent Output)
- Shows: Risk score, level, confidence, headline, factors, actions, forecast
- Updates: When any simulation state changes
- Interactive: No (display only)

### Charts (Visualization)
- LineChart 1: Tank Level + Flow Rate (2 axes)
- LineChart 2: Turbidity + Chlorine
- Updates: Every 2 seconds as history appends
- Interactive: Tooltip on hover

## Event Flow

### User Interaction: Click "Take Action & Close"

```
AlertItem onClick
  ↓
resolveAlert(alertId)
  ↓
setAlerts(prevAlerts => 
  prevAlerts.map(alert => 
    alert.id === alertId 
      ? {...alert, resolved: true}
      : alert
  )
)
  ↓
State update triggers useEffect [alerts]
  ↓
getSystemStatusFromAlerts(unresolvedAlerts)
  ↓
setStatus(newStatus)
  ↓
State update triggers useEffect [scenario, tanks, sensors, alerts, history]
  ↓
computeAIAnalysis(simulationState)
  ↓
setAiAnalysis(newAnalysis)
  ↓
React re-renders all components
  ↓
Alert removed from view / moved to "Resolved" section
AI panel updates with new risk score
Status badges update with new overall health
```

### User Interaction: Change Scenario

```
Button click on new scenario
  ↓
handleScenarioChange(newScenario)
  ↓
setScenario(newScenario)
  ↓
setIsContaminated(false)
  ↓
setAlerts([...new info alert...])
  ↓
setHistory([])  // Fresh start
  ↓
Tank generation code (useEffect) now uses new scenario
  ↓
Sensor generation follows new scenario rules
  ↓
Alert thresholds apply to new scenario
  ↓
AI analysis recomputes with new context
  ↓
UI refreshes showing new scenario behavior
```

## Performance Characteristics

| Operation | Frequency | Cost | Impact |
|-----------|-----------|------|--------|
| Tank generation | 1 Hz | Low | Every second |
| Sensor generation | 1 Hz | Low | Every second |
| Alert check | 0.5 Hz | Low | Every 2 seconds |
| AI computation | Variable | Medium | On state change |
| Chart re-render | 0.5 Hz | Medium | Every 2 seconds |
| Full component tree | 0.5 Hz | Medium | Every 2 seconds |

**Optimizations Applied:**
- useCallback prevents function recreation
- Functional state updates avoid stale closures
- useEffect dependency arrays minimize re-renders
- CSS Variables avoid full theme recalculation
- History capped at 60 entries (prevents growth)

## Deployment

### Development
```bash
npm run dev
# http://localhost:5173 with hot reload
```

### Production
```bash
npm run build
# Creates dist/ with optimized bundle
# Deploy dist/ to static hosting (Vercel, Netlify, GitHub Pages, etc.)
```

### Browser Requirements
- ES2020+ support (React 18)
- CSS Grid support
- No external APIs required

## Future Extensibility

### Easy to Add:
- New scenarios (duplicate scenario switch case)
- Additional sensors (add to SensorReading interface)
- Custom thresholds (parameterize alert conditions)
- New charts (Recharts components)

### Moderate Effort:
- Database backend (replace setInterval with API calls)
- User authentication
- Multi-site support
- Historical trend analysis

### Complex:
- Real IoT integration (Modbus, MQTT)
- Machine learning predictions
- Mobile app (React Native port)
- Mobile-responsive design

---

**Quick Start:** See DOCUMENTATION.md for full details  
**Code Location:** src/App.tsx (all logic in single file)  
**Theme Files:** src/index.css (dark theme variables)
