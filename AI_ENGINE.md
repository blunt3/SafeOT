# SafeWater OT - AI Intelligence Engine Documentation

## Overview

The **AI Intelligence Engine** is a sophisticated, rule-based decision support system that analyzes real-time water system data and generates actionable intelligence for operators. It runs continuously as the simulation state changes, providing contextual risk assessment and recommendations.

## Core Philosophy

**"Transform Data into Insight"**

The engine doesn't just report sensor readings—it:
1. **Contextualizes** readings within the scenario
2. **Scores** risk using a deterministic algorithm
3. **Explains** findings in human language
4. **Recommends** specific actions
5. **Forecasts** critical events

---

## AI Analysis Result Structure

```typescript
interface AIAnalysisResult {
  // Numerical risk assessment (0-100)
  riskScore: number;
  
  // Categorical risk level
  riskLevel: 'Low' | 'Medium' | 'High';
  
  // Confidence in the assessment
  confidence: 'Low' | 'Medium' | 'High';
  
  // One-line summary
  headline: string;
  
  // Detailed explanation (1-3 sentences)
  explanation: string;
  
  // Why this analysis matters (data-driven bullets)
  keyFactors: string[];
  
  // What to do about it (specific actions)
  recommendedActions: string[];
  
  // How long until critical (optional)
  timeToCriticalMinutes?: number;
}
```

---

## Computation Algorithm

### Stage 1: Risk Score Calculation (0-100 Points)

The risk score is calculated deterministically based on:
1. Active alerts
2. Sensor reading thresholds
3. Tank level thresholds
4. Rate-of-change indicators

#### Alert Points

```
if (unresolved_critical_alerts > 0) → +40 points
if (unresolved_warning_alerts > 0) → +20 points
```

**Logic:** Critical issues immediately elevate risk substantially.

#### Sensor Points

**Turbidity (NTU):**
```
if (turbidity > 4)      → +20 points (high contamination risk)
else if (turbidity > 2) → +10 points (elevated but monitored)
```

**Chlorine (mg/L):**
```
if (chlorine < 0.2 OR chlorine > 1.5) → +20 points (critically out of range)
else if (chlorine < 0.4 OR chlorine > 1.2) → +10 points (outside optimal)
```

**Logic:** Water quality sensors are early warning indicators.

#### Tank Level Points

```
if (tankC < 25%) → +15 points (critical supply point low)
if (tankA < 20% OR tankB < 20%) → +10 points (primary tanks low)
```

**Logic:** Tank C is the outlying distribution point; most vulnerable.

#### Rate-of-Change Points

```
if (history.length >= 5):
  recent_drop_rate = (history[-5] - history[-1]) / 4
  if (recent_drop_rate > 5%) → +15 points (rapid decline)
```

**Logic:** Fast-moving situations are higher risk than slow degradation.

#### Capping

```
final_risk_score = min(100, max(0, calculated_score))
```

### Stage 2: Risk Level Mapping

```
riskScore ∈ [0, 25]   → riskLevel = 'Low'    (🟢 Green)
riskScore ∈ [26, 60]  → riskLevel = 'Medium' (🟡 Yellow)
riskScore ∈ [61, 100] → riskLevel = 'High'   (🔴 Red)
```

### Stage 3: Confidence Assessment

**Algorithm:**

```
confidence = 'Low' (default)

// Multiple signals increase confidence
anomaly_count = (turbidity > 2 ? 1 : 0)
              + (chlorine out of range ? 1 : 0)
              + (tankC < 25% ? 1 : 0)
              + (rapid drop ? 1 : 0)

if (critical_alerts >= 1 OR warning_alerts >= 2):
  confidence = 'Medium'

if (anomaly_count >= 2 AND history.length > 20):
  confidence = 'High'
```

**Rationale:**
- Low: Early detection, single sensor
- Medium: Multiple consistent signals or known issues
- High: Diverse anomalies confirmed over time

### Stage 4: Content Generation

#### Headline Generation

Headlines are scenario and risk-level specific:

**Normal Scenario:**
```
riskLevel = 'Low'    → "System operating within normal parameters."
riskLevel = 'Medium' → "Minor variations detected in system readings."
riskLevel = 'High'   → "Multiple system anomalies detected."
```

**Leak Scenario:**
```
riskLevel = 'High' → "High risk of distribution leak detected."
riskLevel = 'Low'  → "Potential leak scenario active."
```

**Pump Failure Scenario:**
```
(Always)  → "Pump failure scenario detected."
```

**Contamination Scenario:**
```
(Always)  → "Water quality anomaly detected."
```

**Drought Scenario:**
```
(Always)  → "Drought scenario: prolonged low inflow detected."
```

#### Explanation Generation

Explanations add context and rationale:

**Normal/Low:**
```
"All sensor readings and tank levels are within expected ranges 
 for the current scenario."
```

**Contamination/High:**
```
"Turbidity is above safe limits and chlorine level is outside 
 its normal range. This can indicate a contamination event in 
 the distribution system."
```

**Leak/High:**
```
"Tank C is draining faster than normal while inflow remains stable. 
 This pattern is consistent with a downstream leak in the 
 distribution network."
```

#### Key Factors

Key factors are dynamically constructed from current state:

**Example for Leak Scenario:**
```
- Tank C level: 42.3%
- Rapid tank level decline detected (8%/2 seconds)
- Inflow/outflow imbalance observed
- Critical tank alert active
- ⚠ Tank C may reach critical level in ~45 minutes
```

**Example for Normal/Low:**
```
- No active alerts
- Tank levels stable (A: 72%, B: 65%, C: 58%)
- Water quality within safe thresholds (Turbidity: 0.5 NTU, Chlorine: 0.8 mg/L)
- All sensors nominal
```

#### Recommended Actions

Actions are scenario-specific with 2-4 recommendations per scenario.

**Leak Scenario:**
```
1. Inspect distribution pipeline between Tank B and Tank C
2. Check for visible leaks or wet ground near the main line
3. Prepare to temporarily reduce flow to limit water loss
4. Consider isolation of affected sections
```

**Pump Failure Scenario:**
```
1. Verify power supply and pump controller status immediately
2. Inspect main intake pump at water source
3. Prepare contingency plan for water rationing if issue persists
4. Activate backup pump if available
```

**Contamination Scenario:**
```
1. Take manual water samples from Tank B and Tank C immediately
2. Notify local health authorities if contamination is confirmed
3. Consider temporarily stopping distribution until quality is verified
4. Increase chlorination if safe to do so
```

**Drought Scenario:**
```
1. Monitor inflow closely for signs of recovery
2. Prepare contingency water supply plans
3. Consider implementing water rationing measures
4. Reduce non-essential water usage
```

**Normal/Low Risk:**
```
1. Continue normal operation
2. Monitor trends weekly
```

### Stage 5: Time-to-Critical Forecast

**Purpose:** Predict how long until Tank C reaches critical level (20%).

**Algorithm:**

```typescript
if (history.length >= 5) {
  // Get last 10 tank C readings
  recentReadings = history.slice(-10).map(h => h.tankLevel);
  
  // Calculate drop rate per reading cycle (2 seconds)
  oldestValue = recentReadings[0];
  newestValue = recentReadings[9];
  dropPerReading = (oldestValue - newestValue) / 9;
  
  // If dropping significantly and below 50%
  if (dropPerReading > 0.5 && newestValue < 50) {
    // How many readings until 20%?
    readingsNeeded = (newestValue - 20) / dropPerReading;
    
    // Convert to minutes (each reading = 2 sec)
    timeToCriticalMinutes = Math.round(readingsNeeded * 2);
    
    // Only show if reasonable (< 120 minutes / 2 hours)
    if (timeToCriticalMinutes > 0 && timeToCriticalMinutes < 120) {
      result.timeToCriticalMinutes = timeToCriticalMinutes;
    }
  }
}
```

**Display:**
```
⚠️ Projected time until Tank C reaches 20%: ~19 minutes (if current trend continues).
```

**Caveats:**
- Linear extrapolation (actual trend may be non-linear)
- Based on recent history only (5 data points)
- Assumes trend continues unchanged
- Useful for alerting to imminent critical state

---

## Integration with Simulation State

### Input: SimulationState

```typescript
interface SimulationState {
  scenario: Scenario;           // Current simulation mode
  tanks: TankLevels;            // Physical tank levels
  sensors: SensorReading;       // Current sensor values
  alerts: Alert[];              // All alerts (resolved + unresolved)
  history: SensorReading[];     // Last 60 sensor readings
}
```

### Computation Trigger

```typescript
useEffect(() => {
  const simulationState: SimulationState = {
    scenario,
    tanks,
    sensors,
    alerts,
    history,
  };
  const analysis = computeAIAnalysis(simulationState);
  setAiAnalysis(analysis);
}, [scenario, tanks, sensors, alerts, history]);
```

**Update Frequency:**
- Triggers when scenario changes (user clicks button)
- Triggers every 1-2 seconds when sensors/tanks update
- Triggers immediately when alerts change (user clicks "Take Action & Close")

### Output: aiAnalysis State

```typescript
const [aiAnalysis, setAiAnalysis] = useState<AIAnalysisResult>({
  riskScore: 0,
  riskLevel: 'Low',
  confidence: 'Low',
  headline: 'System initializing...',
  explanation: 'Waiting for simulation data.',
  keyFactors: [],
  recommendedActions: [],
});
```

---

## UI Presentation: AIIntelligencePanel

### Component Structure

```tsx
<AIIntelligencePanel analysis={aiAnalysis}>
  ├── Header
  │   ├── "🤖 AI Intelligence" label
  │   ├── Headline (bold, prominent)
  │   └── Risk Score (0-100 in colored box)
  ├── Metrics Row
  │   ├── Risk Level badge (Low/Medium/High)
  │   └── Confidence badge (Low/Medium/High)
  ├── Explanation (paragraph text)
  ├── Key Factors (bullet list)
  ├── Recommended Actions (bullet list)
  └── Time-to-Critical (if applicable, warning box)
</AIIntelligencePanel>
```

### Color Scheme

**Risk Level Colors:**
```
Low    🟢 #10b981 (emerald green)
Medium 🟡 #f59e0b (amber/orange)
High   🔴 #ef4444 (red)
```

**Card Styling:**
```
Dark background: #1f2937
Left border: 5px solid (risk color)
Typography: Light gray on dark
Spacing: Comfortable padding
Responsive: Grid layout for badges
```

### Example Renderings

**Normal/Low Risk:**
```
┌─────────────────────────────────────────┐
│ 🤖 AI Intelligence                      │
│                                         │
│ "System operating within normal        │
│  parameters."                           │
│                                 [10]    │
│                              Risk      │
│ Risk Level: Low │ Confidence: Low      │
│                                         │
│ All sensor readings and tank levels    │
│ are within expected ranges.             │
│                                         │
│ Key Factors:                            │
│ • No active alerts                      │
│ • Tank levels stable                    │
│ • Water quality within thresholds       │
│ • All sensors nominal                   │
│                                         │
│ Recommended Actions:                    │
│ • Continue normal operation             │
│ • Monitor trends weekly                 │
└─────────────────────────────────────────┘
```

**Leak/High Risk:**
```
┌─────────────────────────────────────────┐
│ 🤖 AI Intelligence                      │
│                                         │
│ "High risk of distribution leak        │
│  detected."                             │
│                                 [78]    │
│                              Risk      │
│ Risk Level: High │ Confidence: High    │
│                                         │
│ Tank C is draining faster than normal  │
│ while inflow remains stable. Pattern   │
│ consistent with downstream leak.       │
│                                         │
│ Key Factors:                            │
│ • Tank C level: 42.3%                   │
│ • Rapid tank level decline detected    │
│ • Inflow/outflow imbalance observed    │
│ • Critical alert active                 │
│ • ⚠ Tank C critical in ~45 minutes     │
│                                         │
│ Recommended Actions:                    │
│ • Inspect pipeline between B and C     │
│ • Check for visible leaks              │
│ • Prepare to reduce flow               │
│ • Consider isolation of sections       │
│                                         │
│ ⚠️ Projected time: ~45 minutes         │
└─────────────────────────────────────────┘
```

---

## Example Scenarios

### Scenario: Normal Operation, Low Risk

**State:**
```
Scenario: 'normal'
Tank A: 75%, Tank B: 68%, Tank C: 62%
Turbidity: 0.5 NTU (safe: <2)
Chlorine: 0.8 mg/L (safe: 0.4-1.2)
Alerts: 0 unresolved
History: 60 stable readings
```

**Analysis:**
```
riskScore: 0
riskLevel: 'Low'
confidence: 'Low'
headline: "System operating within normal parameters."
explanation: "All sensor readings and tank levels are within expected ranges."
keyFactors: [
  "No active alerts",
  "Tank levels stable",
  "Water quality within safe thresholds",
  "All sensors nominal"
]
recommendedActions: [
  "Continue normal operation",
  "Monitor trends weekly"
]
```

### Scenario: Leak Detection, High Risk

**State:**
```
Scenario: 'leak'
Tank A: 72%, Tank B: 65%, Tank C: 28%  ← Dropping fast!
Turbidity: 0.6 NTU (normal)
Chlorine: 0.7 mg/L (normal)
Alerts: 1 critical (Tank C level), 1 warning (rapid drop)
History: Shows 8% drop last 10 readings
```

**Analysis:**
```
Risk Score Breakdown:
  Critical alert: +40
  No warning alerts only: +0
  Turbidity OK: +0
  Chlorine OK: +0
  Tank C < 25%: NO (28%) → +0
  But drop rate 8%: +15
  ────────────────
  Total: 55 → Capped at 100: 55

riskScore: 55
riskLevel: 'Medium'  ← Trending toward High
confidence: 'High'   ← Multiple signals + history
headline: "High risk of distribution leak detected."
explanation: "Tank C is draining faster than normal while inflow remains stable. 
              This pattern is consistent with a downstream leak."
keyFactors: [
  "Tank C level: 28.0%",
  "Rapid tank level decline detected (8%/2 sec)",
  "Inflow/outflow imbalance observed",
  "Active critical alert for Tank C",
  "⚠ Tank C may reach critical level in ~12 minutes"
]
recommendedActions: [
  "Inspect distribution pipeline between Tank B and Tank C",
  "Check for visible leaks or wet ground near main line",
  "Prepare to temporarily reduce flow to limit water loss",
  "Consider isolation of affected sections"
]
timeToCriticalMinutes: 12
```

### Scenario: Contamination Event, High Risk

**State:**
```
Scenario: 'contamination'
Tank A: 70%, Tank B: 62%, Tank C: 55%
Turbidity: 6.2 NTU (safe: <2) ← SPIKE!
Chlorine: 0.2 mg/L (safe: 0.4-1.2) ← SPIKE!
Alerts: 1 critical (contamination), 1 warning (pressure)
History: Sudden jump in turbidity, drop in chlorine
```

**Analysis:**
```
Risk Score Breakdown:
  Critical alert: +40
  Warning alert: +20
  Turbidity > 4: +20
  Chlorine out of range: +20
  Tank levels OK: +0
  Drop rate normal: +0
  ────────────────
  Total: 100 → Capped at 100: 100

riskScore: 100
riskLevel: 'High'
confidence: 'High'
headline: "Water quality anomaly detected."
explanation: "Turbidity is above safe limits and chlorine is outside its range.
              This pattern indicates a contamination event."
keyFactors: [
  "Turbidity: 6.2 NTU (HIGH) - 3x threshold",
  "Chlorine: 0.2 mg/L (OUT OF RANGE) - well below safe",
  "Critical water quality alert active",
  "Contamination pattern confirmed",
  "Both quality indicators affected simultaneously"
]
recommendedActions: [
  "Take manual water samples from Tank B and Tank C immediately",
  "Notify local health authorities if contamination confirmed",
  "Consider temporarily stopping distribution until verified",
  "Increase chlorination if safe to do so"
]
timeToCriticalMinutes: undefined  ← Not a tank level issue
```

---

## Performance Characteristics

| Metric | Value |
|--------|-------|
| Computation Time | <5ms |
| Update Frequency | Every 1-2 sec (varies with state) |
| Memory Usage | Negligible (no ML models) |
| Dependencies | No external APIs |
| Accuracy | Deterministic (same inputs = same outputs) |

---

## Limitations & Future Enhancements

### Current Limitations

1. **Rule-based only** - No machine learning
2. **Linear forecasting** - Doesn't account for trend changes
3. **Scenario-aware** - Knows 5 scenarios, not other edge cases
4. **Simulated data** - Not tested with real sensor data
5. **No learning** - Doesn't adapt over time

### Future Enhancements

1. **Historical Pattern Recognition** - Detect anomalies vs. baseline
2. **Probabilistic Forecasting** - Multi-path scenarios instead of linear
3. **Anomaly Detection** - Detect unusual patterns not covered by scenarios
4. **Predictive Maintenance** - Alert before equipment likely to fail
5. **Custom Thresholds** - Allow operators to set alert levels
6. **Feedback Loop** - Learn from operator actions
7. **Real Data Integration** - Connect to actual sensors (Modbus, MQTT)
8. **Multi-site Analysis** - Compare across multiple water systems

---

## Testing the AI Engine

### Test Case 1: Normal to Medium Risk

```
1. Start app in 'Normal' scenario
   → Observe: riskScore 0-10, riskLevel 'Low'
2. Wait 30 seconds for history to build
   → Observe: confidence stays 'Low' or becomes 'Medium'
3. Switch to 'Contamination' scenario
   → Observe: riskScore jumps, riskLevel becomes 'High'
4. Observe keyFactors update with turbidity values
5. Observe recommendedActions populate with contamination guidance
```

### Test Case 2: Alert Resolution Feedback

```
1. System in high-risk state with critical alerts
   → Observe: riskScore 70+, riskLevel 'High'
2. Click "Take Action & Close" on each alert
   → After each click: riskScore should decrease
   → After last click: riskLevel should drop to 'Medium' or 'Low'
3. Verify AI panel updates immediately
```

### Test Case 3: Time-to-Critical Accuracy

```
1. Switch to 'Leak' scenario
2. Wait 30 seconds for Tank C to drop
3. Observe timeToCriticalMinutes in keyFactors
4. Manually count down
5. Verify Tank C reaches ~20% near predicted time
```

---

## Conclusion

The AI Intelligence Engine transforms SafeWater OT from a data display system into an **intelligent decision support system**. By combining rule-based scoring, scenario awareness, and explainability, it provides operators with:

- **Confidence** in system health assessment
- **Context** for understanding what's happening
- **Guidance** on what to do about it
- **Visibility** into how the assessment was made

This approach is ideal for safety-critical systems where trust and explainability matter more than raw prediction accuracy.

---

**Version:** 1.0  
**AI Engine:** computeAIAnalysis() function  
**UI Component:** AIIntelligencePanel  
**Last Updated:** November 14, 2025
