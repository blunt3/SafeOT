# SafeWater OT – Water Monitoring Dashboard

## Overview

**SafeWater OT** is a visual, interactive prototype dashboard for a low-cost, AI-assisted monitoring platform designed for small community water systems (such as rural water boards). This is a **single-page web application (SPA)** built with **React** and **TypeScript**, designed to showcase advanced features through realistic simulation.

### Purpose

This dashboard is created for demonstration and educational purposes, specifically to present to judges in a sustainability competition. It illustrates how AI-assisted water quality monitoring and OT security can work together to protect community water systems.

---

## Features

### 1. **Real-Time Sensor Simulation**
- 5 live virtual sensors:
  - Tank Level (%)
  - Flow Rate (L/min)
  - Pressure (bar)
  - Turbidity (NTU – Nephelometric Turbidity Units)
  - Chlorine Level (mg/L)
- Status badges (OK, Warning, Critical) based on intelligent thresholds
- Updates every 1–2 seconds

### 2. **Scenario Simulation**
Switch between 4 realistic scenarios:
- **Normal Operation**: Stable sensor values with minor fluctuations
- **Leak in Distribution Line**: Tank drops, flow increases, pressure decreases
- **Pump Failure**: No flow, tank level drops rapidly
- **Contamination Event**: Turbidity spikes, chlorine drops

### 3. **Historical Data Visualization**
- Two real-time charts using Recharts:
  - Chart 1: Tank Level & Flow Rate over time
  - Chart 2: Turbidity & Chlorine Level over time
- Last 60 data points displayed with automatic scrolling

### 4. **Intelligent Alerts & AI Analysis**
- Automatic alert generation based on sensor thresholds and patterns
- Each alert includes:
  - Timestamp
  - Severity level (Info, Warning, Critical)
  - Source (sensor or system component)
  - Human-readable message
  - Suggested action
- AI Summary: Dynamic interpretation of system state based on current scenario and readings
- OT Security Status: Network monitoring simulation

### 5. **System Overview**
- Community information
- SDGs alignment (Goal 6, 9, 11, 13)
- Overall system status indicator
- Last AI analysis timestamp

### 6. **Clean, Responsive UI**
- Modern card-based layout
- Color-coded status indicators (Green = OK, Yellow = Warning, Red = Critical)
- Scrollable single-page experience
- Optimized for laptop/desktop viewing

---

## Getting Started

### Prerequisites
- Node.js v16 or higher
- npm or yarn

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

3. **Open in browser:**
   The app will automatically open at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

The optimized build will be in the `dist/` directory.

---

## Project Structure

```
src/
├── App.tsx           # Main application component with all logic
├── index.css         # Global styles and utility classes
├── main.tsx          # React entry point
└── index.html        # HTML template
```

### Key Components (inside App.tsx)

- **SensorCard**: Displays individual sensor readings with status badges
- **AlertItem**: Renders individual alert with severity, message, and actions
- **Main sections**:
  - Header with branding
  - Overview cards
  - Scenario controls
  - Live sensor dashboard
  - Historical charts
  - Alerts & AI analysis panel
  - OT Security status
  - Footer

---

## Technical Stack

- **Framework**: React 18+ with TypeScript
- **Build Tool**: Vite 5
- **Charts**: Recharts
- **Styling**: Custom CSS (no external dependencies like Bootstrap/Tailwind needed)
- **State Management**: React Hooks (useState, useEffect, useCallback)

---

## How the Simulation Works

### Sensor Generation
The app uses `setInterval` to generate realistic sensor values every 1-2 seconds. Each scenario has unique generation logic:

- **Normal**: Values fluctuate around healthy ranges
- **Leak**: Tank decreases, flow increases, pressure drops
- **Pump Failure**: Flow near zero, tank drops rapidly
- **Contamination**: Turbidity spikes, chlorine drops

### Alert Triggering
Alerts are triggered when:
- Sensor values cross critical thresholds
- Patterns are detected (e.g., high turbidity + low chlorine = contamination)
- Scenario conditions are met (e.g., no flow in pump failure scenario)

### AI Summary
Updates every 2 seconds based on:
- Current scenario
- Overall system status
- Detected patterns in sensor data

---

## Customization

### Modify Scenario Behavior
Edit the sensor generation logic in the main `useEffect` hook around line ~300 in `App.tsx`:
```typescript
if (scenario === 'leak') {
  // Adjust these ranges for different leak severity
  tankLevel = generateSensorValue(20, 70, tankLevel, 0.75);
  flowRate = generateSensorValue(90, 130, flowRate, 0.8);
  // ...
}
```

### Adjust Thresholds
Modify the `calculateStatus` function (around line ~150) to change when alerts trigger:
```typescript
if (reading.tankLevel < 20 || reading.tankLevel > 95) tankStatus = 'critical';
```

### Add More Sensors
1. Add new state field in `SensorReading` interface
2. Generate values in the `setInterval` hook
3. Add a new `<SensorCard />` component in the JSX
4. Add to chart data and visualization

---

## Sustainability & Impact

### Sustainable Development Goals (SDGs)
This project aligns with:
- **SDG 6**: Clean Water and Sanitation – Ensuring universal water safety
- **SDG 9**: Industry, Innovation, and Infrastructure – Low-cost monitoring technology
- **SDG 11**: Sustainable Cities and Communities – Community water system protection
- **SDG 13**: Climate Action – Reducing water waste through early leak detection

### Real-World Application
SafeWater OT demonstrates how:
- **AI-assisted monitoring** can detect anomalies in small water systems
- **Low-cost sensors** (instead of expensive SCADA systems) can be viable
- **OT Security** protects critical infrastructure from cyber threats
- **Early detection** of leaks, contamination, and failures can save lives and resources

---

## Demo Scenarios

### Scenario: Leak in Distribution Line

1. Click **"Leak in Distribution"** button
2. Observe:
   - Tank level decreases over time
   - Flow rate increases
   - Pressure gradually drops
   - Alert: "Tank level dropping faster than normal – possible leak"
   - AI Analysis: "Pattern suggests a distribution leak. Recommend local inspection."

### Scenario: Contamination Event

1. Click **"Contamination Event"** button
2. Observe:
   - Turbidity spikes sharply
   - Chlorine level drops
   - Charts show dramatic changes
   - Critical alert triggered
   - AI Analysis: "High turbidity with low chlorine detected. Potential contamination event."

---

## Troubleshooting

### Port Already in Use
If port 5173 is in use, Vite will automatically try the next available port (5174, etc.).

### Dependencies Not Installing
Ensure Node.js and npm are properly installed. Run:
```bash
node --version
npm --version
```

### Charts Not Displaying
Charts display after at least 2 data points are collected. Wait 2–3 seconds on app load.

---

## Future Enhancements

Potential features for future iterations:
- Real backend API integration
- User authentication and roles
- Customizable alert thresholds
- Data export (CSV/PDF reports)
- Mobile-responsive design improvements
- WebSocket for real-time collaboration
- Machine learning model integration for predictive analytics

---

## License

This project is for educational and competition use only.

---

## Contact & Support

For more information about SafeWater OT, please visit the main project repository or contact the development team.

---

**Built with ❤️ for the sustainability competition.**
