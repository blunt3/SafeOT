import React, { useState, useEffect, useCallback } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './index.css';

/* ============================================================================
   TYPES & INTERFACES
   ============================================================================ */

type Scenario = 'normal' | 'leak' | 'pump-failure' | 'contamination' | 'drought';
type Severity = 'info' | 'warning' | 'critical';

interface SensorReading {
  timestamp: number;
  tankLevel: number;
  flowRate: number;
  pressure: number;
  turbidity: number;
  chlorine: number;
}

interface Alert {
  id: string;
  timestamp: Date;
  severity: Severity;
  source: string;
  message: string;
  action: string;
  resolved: boolean;
}

interface SystemStatus {
  overall: 'ok' | 'warning' | 'critical';
  tankLevel: 'ok' | 'warning' | 'critical';
  flowRate: 'ok' | 'warning' | 'critical';
  pressure: 'ok' | 'warning' | 'critical';
  turbidity: 'ok' | 'warning' | 'critical';
  chlorine: 'ok' | 'warning' | 'critical';
}

interface TankLevels {
  tankA: number;
  tankB: number;
  tankC: number;
  inflow: number;
}

interface AIAnalysisResult {
  riskScore: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  confidence: 'Low' | 'Medium' | 'High';
  headline: string;
  explanation: string;
  keyFactors: string[];
  recommendedActions: string[];
  timeToCriticalMinutes?: number;
}

interface SimulationState {
  scenario: Scenario;
  tanks: TankLevels;
  sensors: SensorReading;
  alerts: Alert[];
  history: SensorReading[];
}

/* ============================================================================
   HELPER FUNCTIONS
   ============================================================================ */

function generateSensorValue(
  min: number,
  max: number,
  current: number,
  momentum: number = 0.7
): number {
  const random = Math.random();
  const drift = (random - 0.5) * (max - min) * 0.2;
  let newValue = current * momentum + (min + (max - min) / 2) * (1 - momentum) + drift;
  return Math.max(min, Math.min(max, newValue));
}

function getStatusBadge(status: string): string {
  if (status === 'ok') return 'badge-success';
  if (status === 'warning') return 'badge-warning';
  return 'badge-danger';
}

function getStatusColor(status: string): string {
  if (status === 'ok') return '#10b981';
  if (status === 'warning') return '#f59e0b';
  return '#ef4444';
}

/* ============================================================================
   AI ANALYSIS ENGINE
   ============================================================================ */

function computeAIAnalysis(state: SimulationState): AIAnalysisResult {
  const { scenario, tanks, sensors, alerts, history } = state;
  const unresolvedAlerts = alerts.filter((a) => !a.resolved);
  const criticalAlerts = unresolvedAlerts.filter((a) => a.severity === 'critical');
  const warningAlerts = unresolvedAlerts.filter((a) => a.severity === 'warning');

  // ========== RISK SCORE CALCULATION ==========
  let riskScore = 0;

  // Alert-based scoring
  if (criticalAlerts.length > 0) riskScore += 40;
  if (warningAlerts.length > 0) riskScore += 20;

  // Sensor-based scoring
  if (sensors.turbidity > 4) riskScore += 20;
  else if (sensors.turbidity > 2) riskScore += 10;

  if (sensors.chlorine < 0.2 || sensors.chlorine > 1.5) riskScore += 20;
  else if (sensors.chlorine < 0.4 || sensors.chlorine > 1.2) riskScore += 10;

  // Tank level scoring
  if (tanks.tankC < 25) riskScore += 15;
  if (tanks.tankA < 20 || tanks.tankB < 20) riskScore += 10;

  // Tank drop rate scoring (check if Tank C is dropping quickly)
  if (history.length >= 5) {
    const recentTankCValues = history.slice(-5).map((h) => h.tankLevel);
    const oldestValue = recentTankCValues[0];
    const newestValue = recentTankCValues[recentTankCValues.length - 1];
    const dropRate = oldestValue - newestValue;
    if (dropRate > 5) riskScore += 15;
  }

  riskScore = Math.min(100, Math.max(0, riskScore));

  // ========== RISK LEVEL ==========
  let riskLevel: 'Low' | 'Medium' | 'High';
  if (riskScore >= 61) riskLevel = 'High';
  else if (riskScore >= 26) riskLevel = 'Medium';
  else riskLevel = 'Low';

  // ========== CONFIDENCE LEVEL ==========
  let confidence: 'Low' | 'Medium' | 'High' = 'Low';
  
  const multipleAnomalies =
    (sensors.turbidity > 2 ? 1 : 0) +
    (sensors.chlorine < 0.4 || sensors.chlorine > 1.2 ? 1 : 0) +
    (tanks.tankC < 25 ? 1 : 0) +
    (history.length >= 5 && history.slice(-5)[0].tankLevel - history.slice(-5)[4].tankLevel > 5 ? 1 : 0) >= 2;

  if (criticalAlerts.length >= 1 || warningAlerts.length >= 2) {
    confidence = 'Medium';
  }
  if (multipleAnomalies || history.length > 20) {
    confidence = 'High';
  }

  // ========== HEADLINE, EXPLANATION, KEY FACTORS, ACTIONS ==========
  let headline = '';
  let explanation = '';
  let keyFactors: string[] = [];
  let recommendedActions: string[] = [];
  let timeToCriticalMinutes: number | undefined;

  if (scenario === 'normal') {
    if (riskLevel === 'Low') {
      headline = 'System operating within normal parameters.';
      explanation = 'All sensor readings and tank levels are within expected ranges.';
      keyFactors = [
        'No active alerts',
        'Tank levels stable',
        'Water quality within safe thresholds',
        'All sensors nominal',
      ];
      recommendedActions = ['Continue normal operation', 'Monitor trends weekly'];
    } else if (riskLevel === 'Medium') {
      headline = 'Minor variations detected in system readings.';
      explanation =
        'Some sensors are showing readings outside normal ranges, but no critical issues detected. Continued monitoring recommended.';
      keyFactors = [
        `${unresolvedAlerts.length} active alert(s)`,
        'Tank levels in acceptable range',
        'Water quality indicators slightly elevated',
      ];
      recommendedActions = ['Review alert details', 'Monitor for escalation', 'Check sensor calibration'];
    } else {
      headline = 'Multiple system anomalies detected.';
      explanation =
        'Several sensors are showing concerning readings. Investigate potential equipment issues or parameter drifts.';
      keyFactors = [
        `${criticalAlerts.length} critical alert(s)`,
        `${warningAlerts.length} warning alert(s)`,
        'Multiple sensor anomalies',
      ];
      recommendedActions = [
        'Investigate critical alerts immediately',
        'Check sensor health',
        'Consider manual verification',
      ];
    }
  } else if (scenario === 'leak') {
    if (riskLevel === 'High') {
      headline = 'High risk of distribution leak detected.';
      explanation =
        'Tank C is draining faster than normal inflow. This pattern is consistent with a downstream leak in the distribution network.';
      keyFactors = [
        `Tank C level: ${tanks.tankC.toFixed(1)}%`,
        'Rapid tank level decline detected',
        'Inflow/outflow imbalance observed',
        'Critical tank alert active',
      ];
      recommendedActions = [
        'Inspect distribution pipeline between Tank B and Tank C',
        'Check for visible leaks or wet ground near main line',
        'Prepare to temporarily reduce flow to limit water loss',
        'Consider isolation of affected sections',
      ];
    } else {
      headline = 'Potential leak scenario active.';
      explanation = 'Tank C levels are lower than normal. Monitor for accelerating decline patterns.';
      keyFactors = [`Tank C level: ${tanks.tankC.toFixed(1)}%`, 'System in leak scenario mode'];
      recommendedActions = ['Monitor Tank C trend closely', 'Be ready to inspect pipeline'];
    }
  } else if (scenario === 'pump-failure') {
    headline = 'Pump failure scenario detected.';
    explanation = 'Source inflow is significantly reduced or stopped. System is running on stored water only.';
    keyFactors = [
      `Inflow rate: ${sensors.flowRate.toFixed(1)} L/min`,
      'Tank levels declining',
      'Pump status alert active',
      `All tanks dropping: A=${tanks.tankA.toFixed(1)}%, B=${tanks.tankB.toFixed(1)}%, C=${tanks.tankC.toFixed(1)}%`,
    ];
    recommendedActions = [
      'Verify power supply and pump controller status immediately',
      'Inspect main intake pump at water source',
      'Prepare contingency plan for water rationing if issue persists',
      'Activate backup pump if available',
    ];
  } else if (scenario === 'contamination') {
    headline = 'Water quality anomaly detected.';
    explanation =
      'Turbidity and/or chlorine levels are outside safe ranges. This can indicate a contamination event in the distribution system.';
    keyFactors = [
      `Turbidity: ${sensors.turbidity.toFixed(2)} NTU${sensors.turbidity > 4 ? ' (HIGH)' : ''}`,
      `Chlorine: ${sensors.chlorine.toFixed(2)} mg/L${sensors.chlorine < 0.4 || sensors.chlorine > 1.2 ? ' (OUT OF RANGE)' : ''}`,
      'Critical water quality alert active',
      'Possible contamination event',
    ];
    recommendedActions = [
      'Take manual water samples from Tank B and Tank C immediately',
      'Notify local health authorities if contamination is confirmed',
      'Consider temporarily stopping distribution until quality is verified',
      'Increase chlorination if safe to do so',
    ];
  } else if (scenario === 'drought') {
    headline = 'Drought scenario: prolonged low inflow detected.';
    explanation = 'Source inflow is critically low. Tank levels are declining steadily. Water conservation measures recommended.';
    keyFactors = [
      `Inflow rate: ${sensors.flowRate.toFixed(1)} L/min (low)`,
      `Tank C level: ${tanks.tankC.toFixed(1)}%`,
      'Sustained drought conditions',
      `All tanks below normal: A=${tanks.tankA.toFixed(1)}%, B=${tanks.tankB.toFixed(1)}%`,
    ];
    recommendedActions = [
      'Monitor inflow closely for signs of recovery',
      'Prepare contingency water supply plans',
      'Consider implementing water rationing measures',
      'Reduce non-essential water usage',
    ];
  }

  // ========== TIME TO CRITICAL FORECAST ==========
  if (history.length >= 5) {
    const recentTankCReadings = history.slice(-10).map((h) => h.tankLevel);
    if (recentTankCReadings.length >= 2) {
      const oldestValue = recentTankCReadings[0];
      const newestValue = recentTankCReadings[recentTankCReadings.length - 1];
      const dropPerReading = (oldestValue - newestValue) / (recentTankCReadings.length - 1);

      if (dropPerReading > 0.5 && newestValue < 50) {
        const readingsNeeded = (newestValue - 20) / dropPerReading;
        timeToCriticalMinutes = Math.round(readingsNeeded * 2);
        if (timeToCriticalMinutes > 0 && timeToCriticalMinutes < 120) {
          keyFactors.push(`⚠ Tank C may reach critical level in ~${timeToCriticalMinutes} minutes`);
        }
      }
    }
  }

  return {
    riskScore,
    riskLevel,
    confidence,
    headline,
    explanation,
    keyFactors,
    recommendedActions,
    timeToCriticalMinutes,
  };
}

/* ============================================================================
   COMPONENT: SENSOR CARD
   ============================================================================ */

interface SensorCardProps {
  name: string;
  value: number;
  unit: string;
  status: string;
}

const SensorCard: React.FC<SensorCardProps> = ({ name, value, unit, status }) => (
  <div className="card">
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
      <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: 0 }}>{name}</h3>
      <span className={`badge ${getStatusBadge(status)}`}>{status.toUpperCase()}</span>
    </div>
    <div style={{ fontSize: '28px', fontWeight: '700', color: getStatusColor(status), marginBottom: '8px' }}>
      {value.toFixed(1)}
    </div>
    <div style={{ fontSize: '12px', color: '#6b7280' }}>{unit}</div>
  </div>
);

/* ============================================================================
   COMPONENT: ALERT ITEM
   ============================================================================ */

interface AlertItemProps {
  alert: Alert;
  onResolve?: (alertId: string) => void;
}

const AlertItem: React.FC<AlertItemProps> = ({ alert, onResolve }) => (
  <div className={`alert-item ${alert.resolved ? 'alert-resolved' : `alert-${alert.severity}`}`} style={{
    padding: '12px',
    borderLeft: `4px solid ${getStatusColor(alert.severity)}`,
    backgroundColor: alert.resolved ? 'rgba(107, 114, 128, 0.1)' : alert.severity === 'critical' ? 'rgba(239, 68, 68, 0.05)' : alert.severity === 'warning' ? 'rgba(245, 158, 11, 0.05)' : 'rgba(59, 130, 246, 0.05)',
    borderRadius: '4px',
    marginBottom: '12px',
    opacity: alert.resolved ? 0.7 : 1,
  }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <span className={`badge badge-${alert.resolved ? 'info' : alert.severity === 'critical' ? 'danger' : alert.severity === 'warning' ? 'warning' : 'info'}`}>
          {alert.resolved ? 'RESOLVED' : alert.severity.toUpperCase()}
        </span>
      </div>
      <span style={{ fontSize: '11px', color: '#6b7280' }}>
        {alert.timestamp.toLocaleTimeString()}
      </span>
    </div>
    <div style={{ fontSize: '13px', fontWeight: '600', marginBottom: '4px' }}>
      {alert.message}
    </div>
    <div style={{ fontSize: '12px', color: '#6b7280' }}>
      <strong>Source:</strong> {alert.source}
    </div>
    <div style={{ fontSize: '12px', color: '#047857', marginTop: '8px' }}>
      <strong>Action:</strong> {alert.action}
    </div>
    {!alert.resolved && onResolve && (
      <button
        onClick={() => onResolve(alert.id)}
        className="btn btn-primary"
        style={{
          marginTop: '8px',
          padding: '6px 12px',
          fontSize: '12px',
          cursor: 'pointer',
        }}
      >
        Take Action & Close
      </button>
    )}
  </div>
);

/* ============================================================================
   COMPONENT: TANK SIMULATION PANEL
   ============================================================================ */

interface TankSimulationPanelProps {
  tanks: TankLevels;
  scenario: Scenario;
  isContaminated: boolean;
}

const TankSimulationPanel: React.FC<TankSimulationPanelProps> = ({ tanks, scenario, isContaminated }) => {
  const getTankFillClass = (level: number, isContaminated: boolean) => {
    if (isContaminated) return 'contaminated';
    if (level < 30) return 'critical';
    if (level < 50) return 'warning';
    return '';
  };

  const getFlowArrowClass = (inflow: number) => {
    if (inflow < 1) return 'zero';
    if (inflow > 80) return 'high';
    return '';
  };

  const scenarioDescriptions: Record<Scenario, string> = {
    normal: 'Normal Operation: Water flows steadily through the distribution system. Tank levels remain stable with steady community demand.',
    leak: 'Leak in Distribution Line: Tank C is draining faster than normal. The system continues pumping but water is being lost downstream of Tank C.',
    'pump-failure': 'Pump Failure: No water is entering Tank A from the source. The system relies on stored water only, and all tank levels decline.',
    contamination: 'Possible Contamination Event: Water quality has degraded. Turbidity is elevated and chlorine levels are outside safe ranges throughout the system.',
    drought: 'Drought / Low Source: Insufficient water is entering the system from the source. All tanks are slowly depleting as demand continues.',
  };

  return (
    <div style={{ marginBottom: '32px' }}>
      <h2 style={{ marginBottom: '16px' }}>Water System Simulation (Mini-SCADA)</h2>
      <div className="tank-container">
        {/* Source */}
        <div className="tank-system" style={{ justifyContent: 'flex-end', paddingBottom: '80px' }}>
          <div className="source-label">💧 Water Source</div>
          <div style={{ fontSize: '24px' }}>🌊</div>
        </div>

        {/* Flow Arrow Source to Tank A */}
        <div className={`flow-arrow ${getFlowArrowClass(tanks.inflow)}`} style={{ alignSelf: 'center' }}>
          ➜
        </div>

        {/* Tank A */}
        <div className="tank-system">
          <div className="tank-label">Tank A</div>
          <div className="tank-visual">
            <div
              className={`tank-fill ${getTankFillClass(tanks.tankA, false)}`}
              style={{ height: `${tanks.tankA}%` }}
            >
              {tanks.tankA > 15 && `${tanks.tankA.toFixed(0)}%`}
            </div>
          </div>
          <div className="tank-percentage">{tanks.tankA.toFixed(1)}%</div>
        </div>

        {/* Flow Arrow Tank A to Tank B */}
        <div className="flow-arrow" style={{ alignSelf: 'center' }}>➜</div>

        {/* Tank B */}
        <div className="tank-system">
          <div className="tank-label">Tank B</div>
          <div className="tank-visual">
            <div
              className={`tank-fill ${getTankFillClass(tanks.tankB, false)}`}
              style={{ height: `${tanks.tankB}%` }}
            >
              {tanks.tankB > 15 && `${tanks.tankB.toFixed(0)}%`}
            </div>
          </div>
          <div className="tank-percentage">{tanks.tankB.toFixed(1)}%</div>
        </div>

        {/* Flow Arrow Tank B to Tank C */}
        <div className={`flow-arrow ${scenario === 'leak' ? 'high' : ''}`} style={{ alignSelf: 'center' }}>➜</div>

        {/* Tank C */}
        <div className="tank-system">
          <div className="tank-label">Tank C</div>
          <div className="tank-visual">
            <div
              className={`tank-fill ${getTankFillClass(tanks.tankC, isContaminated)}`}
              style={{ height: `${tanks.tankC}%` }}
            >
              {tanks.tankC > 15 && `${tanks.tankC.toFixed(0)}%`}
            </div>
          </div>
          <div className="tank-percentage">{tanks.tankC.toFixed(1)}%</div>
        </div>

        {/* Flow Arrow Tank C to Community */}
        <div className={`flow-arrow large ${scenario === 'leak' ? 'high' : ''}`} style={{ alignSelf: 'center' }}>
          ➜
        </div>

        {/* Community Demand */}
        <div className="tank-system" style={{ justifyContent: 'flex-end', paddingBottom: '80px' }}>
          <div className="demand-label">👥 Community</div>
          <div style={{ fontSize: '24px' }}>🏘️</div>
        </div>
      </div>

      <div className="scenario-description">
        <strong>📋 Current Scenario:</strong> {scenarioDescriptions[scenario]}
      </div>
    </div>
  );
};

/* ============================================================================
   COMPONENT: AI INTELLIGENCE PANEL
   ============================================================================ */

interface AIIntelligencePanelProps {
  analysis: AIAnalysisResult;
}

const AIIntelligencePanel: React.FC<AIIntelligencePanelProps> = ({ analysis }) => {
  const getRiskScoreColor = (riskLevel: string): string => {
    if (riskLevel === 'Low') return '#10b981';
    if (riskLevel === 'Medium') return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div className="card" style={{ marginBottom: '24px', borderLeft: `5px solid ${getRiskScoreColor(analysis.riskLevel)}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
        <div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#9ca3af', textTransform: 'uppercase', marginBottom: '8px' }}>
            🤖 AI Intelligence
          </div>
          <h2 style={{ fontSize: '24px', fontWeight: '700', margin: '0', color: '#f3f4f6', marginBottom: '4px' }}>
            {analysis.headline}
          </h2>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              width: '80px',
              height: '80px',
              borderRadius: '8px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: getRiskScoreColor(analysis.riskLevel),
              opacity: 0.1,
              border: `2px solid ${getRiskScoreColor(analysis.riskLevel)}`,
            }}
          >
            <div style={{ fontSize: '32px', fontWeight: '700', color: getRiskScoreColor(analysis.riskLevel) }}>
              {analysis.riskScore}
            </div>
            <div style={{ fontSize: '10px', fontWeight: '600', color: getRiskScoreColor(analysis.riskLevel), textTransform: 'uppercase' }}>
              Risk
            </div>
          </div>
        </div>
      </div>

      <p style={{ fontSize: '14px', lineHeight: '1.6', margin: '0 0 16px 0', color: '#d1d5db' }}>
        {analysis.explanation}
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
        <div>
          <div style={{ fontSize: '12px', fontWeight: '600', color: '#9ca3af', marginBottom: '8px', textTransform: 'uppercase' }}>
            Risk Level
          </div>
          <div style={{ fontSize: '18px', fontWeight: '700', color: getRiskScoreColor(analysis.riskLevel) }}>
            {analysis.riskLevel}
          </div>
        </div>
        <div>
          <div style={{ fontSize: '12px', fontWeight: '600', color: '#9ca3af', marginBottom: '8px', textTransform: 'uppercase' }}>
            Confidence
          </div>
          <div style={{ fontSize: '18px', fontWeight: '700', color: '#06b6d4' }}>
            {analysis.confidence}
          </div>
        </div>
      </div>

      {analysis.keyFactors.length > 0 && (
        <div style={{ marginBottom: '16px' }}>
          <div style={{ fontSize: '12px', fontWeight: '600', color: '#9ca3af', marginBottom: '8px', textTransform: 'uppercase' }}>
            Key Factors
          </div>
          <ul style={{ margin: '0', paddingLeft: '20px', fontSize: '13px', color: '#d1d5db', lineHeight: '1.8' }}>
            {analysis.keyFactors.map((factor, idx) => (
              <li key={idx} style={{ marginBottom: '4px' }}>
                {factor}
              </li>
            ))}
          </ul>
        </div>
      )}

      {analysis.recommendedActions.length > 0 && (
        <div style={{ marginBottom: '16px' }}>
          <div style={{ fontSize: '12px', fontWeight: '600', color: '#9ca3af', marginBottom: '8px', textTransform: 'uppercase' }}>
            Recommended Actions
          </div>
          <ul style={{ margin: '0', paddingLeft: '20px', fontSize: '13px', color: '#d1d5db', lineHeight: '1.8' }}>
            {analysis.recommendedActions.map((action, idx) => (
              <li key={idx} style={{ marginBottom: '4px' }}>
                {action}
              </li>
            ))}
          </ul>
        </div>
      )}

      {analysis.timeToCriticalMinutes !== undefined && (
        <div
          style={{
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '6px',
            padding: '12px',
            fontSize: '13px',
            color: '#fca5a5',
            fontWeight: '500',
          }}
        >
          ⚠️ Projected time until Tank C reaches 20%: ~{analysis.timeToCriticalMinutes} minutes (if current trend continues).
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   MAIN APP COMPONENT
   ============================================================================ */

const App: React.FC = () => {
  // State: Scenario
  const [scenario, setScenario] = useState<Scenario>('normal');

  // State: Tank levels
  const [tanks, setTanks] = useState<TankLevels>({
    tankA: 75,
    tankB: 65,
    tankC: 55,
    inflow: 80,
  });

  // State: Contamination flag
  const [isContaminated, setIsContaminated] = useState(false);

  // State: Current sensor readings
  const [sensors, setSensors] = useState<SensorReading>({
    timestamp: 0,
    tankLevel: 55,
    flowRate: 85,
    pressure: 2.5,
    turbidity: 0.5,
    chlorine: 0.8,
  });

  // State: Historical data for charts
  const [history, setHistory] = useState<SensorReading[]>([]);

  // State: Alerts
  const [alerts, setAlerts] = useState<Alert[]>([]);

  // State: System status
  const [status, setStatus] = useState<SystemStatus>({
    overall: 'ok',
    tankLevel: 'ok',
    flowRate: 'ok',
    pressure: 'ok',
    turbidity: 'ok',
    chlorine: 'ok',
  });

  // State: AI Summary
  const [aiSummary, setAiSummary] = useState<string>('AI analysis: System initializing...');

  // State: OT Security Status
  const [otSecurityMessage, setOtSecurityMessage] = useState<string>('ICS network stable. No unusual traffic detected.');

  // State: Tracking previous tank levels for leak detection
  const [prevTankCLevel, setPrevTankCLevel] = useState(55);

  // State: AI Analysis
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysisResult>({
    riskScore: 0,
    riskLevel: 'Low',
    confidence: 'Low',
    headline: 'System initializing...',
    explanation: 'Waiting for simulation data.',
    keyFactors: [],
    recommendedActions: [],
  });

  // Scenario change handler
  const handleScenarioChange = useCallback((newScenario: Scenario) => {
    setScenario(newScenario);
    setIsContaminated(false);
    
    const scenarioLabel: Record<Scenario, string> = {
      normal: 'Normal Operation',
      leak: 'Leak in Distribution Line',
      'pump-failure': 'Pump Failure',
      contamination: 'Possible Contamination Event',
      drought: 'Drought / Low Source',
    };

    setAlerts((prev) => [
      ...prev,
      {
        id: `scenario-${Date.now()}`,
        timestamp: new Date(),
        severity: 'info',
        source: 'System',
        message: `Scenario changed to: ${scenarioLabel[newScenario]} (Simulation)`,
        action: 'Observe system behavior changes',
        resolved: false,
      },
    ]);

    setHistory([]);
  }, []);

  // Calculate sensor status based on thresholds
  const calculateStatus = useCallback((reading: SensorReading): SystemStatus => {
    let tankStatus: 'ok' | 'warning' | 'critical' = 'ok';
    if (reading.tankLevel < 20 || reading.tankLevel > 95) tankStatus = 'critical';
    else if (reading.tankLevel < 40 || reading.tankLevel > 80) tankStatus = 'warning';

    let flowStatus: 'ok' | 'warning' | 'critical' = 'ok';
    if (scenario === 'pump-failure' && reading.flowRate < 5) flowStatus = 'critical';
    else if (reading.flowRate < 20) flowStatus = 'warning';
    else if (reading.flowRate > 150) flowStatus = 'warning';

    let pressureStatus: 'ok' | 'warning' | 'critical' = 'ok';
    if (reading.pressure < 1.5) pressureStatus = 'critical';
    else if (reading.pressure < 2.0) pressureStatus = 'warning';
    else if (reading.pressure > 3.5) pressureStatus = 'critical';

    let turbidityStatus: 'ok' | 'warning' | 'critical' = 'ok';
    if (reading.turbidity > 5) turbidityStatus = 'critical';
    else if (reading.turbidity > 2) turbidityStatus = 'warning';

    let chlorineStatus: 'ok' | 'warning' | 'critical' = 'ok';
    if (reading.chlorine < 0.2 || reading.chlorine > 1.5) chlorineStatus = 'critical';
    else if (reading.chlorine < 0.4 || reading.chlorine > 1.2) chlorineStatus = 'warning';

    const overallStatus: 'ok' | 'warning' | 'critical' =
      tankStatus === 'critical' || flowStatus === 'critical' || pressureStatus === 'critical' || turbidityStatus === 'critical' || chlorineStatus === 'critical'
        ? 'critical'
        : tankStatus === 'warning' || flowStatus === 'warning' || pressureStatus === 'warning' || turbidityStatus === 'warning' || chlorineStatus === 'warning'
        ? 'warning'
        : 'ok';

    return {
      overall: overallStatus,
      tankLevel: tankStatus,
      flowRate: flowStatus,
      pressure: pressureStatus,
      turbidity: turbidityStatus,
      chlorine: chlorineStatus,
    };
  }, [scenario]);

  // Resolve an alert by ID
  const resolveAlert = useCallback((alertId: string) => {
    setAlerts((prevAlerts) =>
      prevAlerts.map((alert) =>
        alert.id === alertId ? { ...alert, resolved: true } : alert
      )
    );
  }, []);

  // Calculate system status from unresolved alerts
  const getSystemStatusFromAlerts = useCallback((unresolvedAlerts: Alert[]): SystemStatus => {
    const hasCritical = unresolvedAlerts.some((a) => a.severity === 'critical');
    const hasWarning = unresolvedAlerts.some((a) => a.severity === 'warning');

    const overallStatus: 'ok' | 'warning' | 'critical' = hasCritical ? 'critical' : hasWarning ? 'warning' : 'ok';

    // For individual statuses, we can map alert sources to sensor types
    let tankStatus: 'ok' | 'warning' | 'critical' = 'ok';
    let flowStatus: 'ok' | 'warning' | 'critical' = 'ok';
    let pressureStatus: 'ok' | 'warning' | 'critical' = 'ok';
    let turbidityStatus: 'ok' | 'warning' | 'critical' = 'ok';
    let chlorineStatus: 'ok' | 'warning' | 'critical' = 'ok';

    unresolvedAlerts.forEach((alert) => {
      const severity = alert.severity === 'critical' ? 'critical' : 'warning';
      if (alert.source.includes('Tank')) tankStatus = severity;
      if (alert.source.includes('Flow')) flowStatus = severity;
      if (alert.source.includes('Pressure')) pressureStatus = severity;
      if (alert.source.includes('Turbidity')) turbidityStatus = severity;
      if (alert.source.includes('Chlorine')) chlorineStatus = severity;
    });

    return {
      overall: overallStatus,
      tankLevel: tankStatus,
      flowRate: flowStatus,
      pressure: pressureStatus,
      turbidity: turbidityStatus,
      chlorine: chlorineStatus,
    };
  }, []);

  // Update tanks and sensors based on scenario
  useEffect(() => {
    const interval = setInterval(() => {
      setTanks((prevTanks) => {
        let tankA = prevTanks.tankA;
        let tankB = prevTanks.tankB;
        let tankC = prevTanks.tankC;
        let inflow = prevTanks.inflow;
        let newTurbidity = sensors.turbidity;
        let newChlorine = sensors.chlorine;

        if (scenario === 'normal') {
          // Normal: stable inflow, moderate demand, balanced levels
          inflow = generateSensorValue(75, 85, inflow, 0.9);
          
          // Slight oscillation around stable levels
          const demand = 20 + Math.random() * 15;
          tankA = generateSensorValue(70, 85, tankA, 0.95);
          tankB = generateSensorValue(60, 75, tankB, 0.93);
          tankC = generateSensorValue(50, 70, tankC, 0.92);
        } else if (scenario === 'leak') {
          // Leak: high outflow from Tank C, compensation from upstream
          inflow = generateSensorValue(75, 95, inflow, 0.9);
          
          // Tank A relatively stable
          tankA = generateSensorValue(65, 80, tankA, 0.95);
          
          // Tank B slight decrease as it feeds Tank C
          tankB = generateSensorValue(55, 75, tankB, 0.88);
          
          // Tank C drains faster due to leak
          const leakRate = 0.08;
          tankC = Math.max(10, tankC - leakRate * 10 + (Math.random() - 0.5) * 5);
        } else if (scenario === 'pump-failure') {
          // Pump failure: zero inflow, all tanks decline
          inflow = Math.max(0, inflow * 0.9 - 5);
          
          // All tanks slowly decline
          const demandRate = 0.05;
          tankA = Math.max(5, tankA - demandRate * 10 + (Math.random() - 0.5) * 2);
          tankB = Math.max(5, tankB - demandRate * 10 + (Math.random() - 0.5) * 2);
          tankC = Math.max(5, tankC - demandRate * 12 + (Math.random() - 0.5) * 2);
        } else if (scenario === 'contamination') {
          // Contamination: normal flow, degraded water quality
          inflow = generateSensorValue(75, 85, inflow, 0.9);
          tankA = generateSensorValue(70, 85, tankA, 0.95);
          tankB = generateSensorValue(60, 75, tankB, 0.93);
          tankC = generateSensorValue(50, 70, tankC, 0.92);
          
          // Water quality degrades
          newTurbidity = Math.min(8, sensors.turbidity + 0.15);
          newChlorine = Math.max(0.1, sensors.chlorine - 0.05);
          
          setIsContaminated(true);
        } else if (scenario === 'drought') {
          // Drought: low inflow, slow decline
          inflow = generateSensorValue(20, 40, inflow, 0.95);
          
          const demandRate = 0.03;
          tankA = Math.max(5, tankA - demandRate * 8 + (Math.random() - 0.5) * 2);
          tankB = Math.max(5, tankB - demandRate * 8 + (Math.random() - 0.5) * 2);
          tankC = Math.max(5, tankC - demandRate * 10 + (Math.random() - 0.5) * 2);
        }

        // Update sensor values based on tank levels
        setSensors((prevSensors) => {
          const avgTankLevel = (tankA + tankB + tankC) / 3;
          const newFlowRate = (inflow * 0.8) + (Math.random() - 0.5) * 10;
          const pressure = 1.8 + (avgTankLevel / 100) * 1.5 + (Math.random() - 0.5) * 0.3;

          return {
            timestamp: prevSensors.timestamp + 1,
            tankLevel: avgTankLevel,
            flowRate: Math.max(0, newFlowRate),
            pressure: Math.max(0, pressure),
            turbidity: newTurbidity,
            chlorine: newChlorine,
          };
        });

        return {
          tankA: Math.max(0, Math.min(100, tankA)),
          tankB: Math.max(0, Math.min(100, tankB)),
          tankC: Math.max(0, Math.min(100, tankC)),
          inflow: Math.max(0, Math.min(100, inflow)),
        };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [scenario, sensors.turbidity, sensors.chlorine]);

  // Update history, status, alerts, and AI summary
  useEffect(() => {
    const updateTimer = setInterval(() => {
      setSensors((prev) => {
        const newStatus = calculateStatus(prev);
        setStatus(newStatus);

        // Update history (keep last 60 points)
        setHistory((prevHistory) => {
          const updated = [...prevHistory, prev];
          return updated.slice(-60);
        });

        // Generate alerts based on thresholds and patterns
        const newAlerts: Alert[] = [];

        // Tank level alerts
        if (newStatus.tankLevel === 'critical' && prev.tankLevel <= 20) {
          newAlerts.push({
            id: `alert-${Date.now()}-tank-critical`,
            timestamp: new Date(),
            severity: 'critical',
            source: 'Tank Level Sensor',
            message: 'Tank level critically low – water supply at risk.',
            action: 'Check tank status immediately. Verify pump operation.',
            resolved: false,
          });
        }

        // Leak detection: Tank C dropping faster than normal
        if (scenario === 'leak' && prev.tankLevel < prevTankCLevel - 2) {
          newAlerts.push({
            id: `alert-${Date.now()}-leak`,
            timestamp: new Date(),
            severity: 'warning',
            source: 'Tank Level Analysis',
            message: 'Tank C is dropping faster than normal – possible leak in distribution line.',
            action: 'Inspect distribution line sectors. Check for visible water loss.',
            resolved: false,
          });
        }
        setPrevTankCLevel(prev.tankLevel);

        // Pump failure
        if (newStatus.flowRate === 'critical' && scenario === 'pump-failure' && prev.flowRate < 2) {
          newAlerts.push({
            id: `alert-${Date.now()}-pump`,
            timestamp: new Date(),
            severity: 'critical',
            source: 'Flow Rate Sensor',
            message: 'No flow detected while demand exists – possible pump failure.',
            action: 'Inspect pump unit. Check power supply and mechanical connections.',
            resolved: false,
          });
        }

        // Pressure alert
        if (newStatus.pressure === 'critical' && prev.pressure < 1.5) {
          newAlerts.push({
            id: `alert-${Date.now()}-pressure`,
            timestamp: new Date(),
            severity: 'warning',
            source: 'Pressure Sensor',
            message: 'Pressure below safe operating range.',
            action: 'Check for distribution line leaks. Verify pump performance.',
            resolved: false,
          });
        }

        // Turbidity alert
        if (newStatus.turbidity === 'critical' && prev.turbidity > 4) {
          newAlerts.push({
            id: `alert-${Date.now()}-turbidity`,
            timestamp: new Date(),
            severity: 'critical',
            source: 'Turbidity Sensor',
            message: 'Turbidity above safe threshold – potential contamination event.',
            action: 'Take manual water quality samples immediately. Consider distribution stop.',
            resolved: false,
          });
        }

        // Contamination pattern
        if (scenario === 'contamination' && prev.turbidity > 2 && prev.chlorine < 0.5) {
          newAlerts.push({
            id: `alert-${Date.now()}-contamination`,
            timestamp: new Date(),
            severity: 'critical',
            source: 'Water Quality Analysis',
            message: 'High turbidity with low chlorine detected – contamination event.',
            action: 'Increase chlorination. Schedule immediate water quality testing.',
            resolved: false,
          });
        }

        // Drought alert
        if (scenario === 'drought' && prev.tankLevel < 30) {
          newAlerts.push({
            id: `alert-${Date.now()}-drought`,
            timestamp: new Date(),
            severity: 'warning',
            source: 'System Analysis',
            message: 'Prolonged low inflow – possible drought or source limitation.',
            action: 'Monitor inflow closely. Prepare contingency water supply plans.',
            resolved: false,
          });
        }

        if (newAlerts.length > 0) {
          setAlerts((prevAlerts) => [newAlerts[0], ...prevAlerts].slice(0, 20));
        }

        // Update AI summary based on scenario and status
        const unresolvedAlertCount = alerts.filter((a) => !a.resolved).length;
        
        if (scenario === 'normal') {
          if (newStatus.overall === 'ok' && unresolvedAlertCount === 0) {
            setAiSummary('AI analysis: All readings within expected range. System operating normally.');
          } else if (unresolvedAlertCount > 0) {
            setAiSummary(`AI analysis: ${unresolvedAlertCount} active alert(s) requiring attention. Monitor system closely.`);
          } else if (newStatus.overall === 'warning') {
            setAiSummary('AI analysis: Minor variations detected. Continued monitoring recommended.');
          }
        } else if (scenario === 'leak') {
          if (unresolvedAlertCount > 0) {
            setAiSummary(`AI analysis: Leak scenario active with ${unresolvedAlertCount} unresolved alert(s). Tank C draining faster than inflow. Immediate inspection recommended.`);
          } else {
            setAiSummary('AI analysis: Tank C draining faster than inflow. Leak detected downstream. Immediate inspection recommended.');
          }
        } else if (scenario === 'pump-failure') {
          if (unresolvedAlertCount > 0) {
            setAiSummary(`AI analysis: Pump failure scenario active with ${unresolvedAlertCount} critical alert(s). Source inflow stopped. System running on stored water only.`);
          } else {
            setAiSummary('AI analysis: Source inflow stopped. Pump failure suspected. System running on stored water only.');
          }
        } else if (scenario === 'contamination') {
          if (unresolvedAlertCount > 0) {
            setAiSummary(`AI analysis: Contamination event with ${unresolvedAlertCount} active alert(s). High turbidity and low chlorine detected. Immediate action required.`);
          } else {
            setAiSummary('AI analysis: Water quality anomaly detected. High turbidity and low chlorine suggest contamination. Immediate action required.');
          }
        } else if (scenario === 'drought') {
          if (unresolvedAlertCount > 0) {
            setAiSummary(`AI analysis: Drought scenario with ${unresolvedAlertCount} warning alert(s). Source inflow critically low. Tank levels declining steadily.`);
          } else {
            setAiSummary('AI analysis: Source inflow critically low. Drought or source limitation suspected. Tank levels declining steadily.');
          }
        }

        // Update OT Security
        if (scenario === 'contamination' || scenario === 'pump-failure' || newStatus.overall === 'critical') {
          setOtSecurityMessage('⚠ Increased Modbus retries detected, but within expected range. Network stable.');
        } else {
          setOtSecurityMessage('✓ ICS network stable. No unusual traffic detected.');
        }

        return prev;
      });
    }, 2000);

    return () => clearInterval(updateTimer);
  }, [scenario, calculateStatus, prevTankCLevel]);

  // Update status based on unresolved alerts
  useEffect(() => {
    const unresolvedAlerts = alerts.filter((a) => !a.resolved);
    const alertBasedStatus = getSystemStatusFromAlerts(unresolvedAlerts);
    setStatus(alertBasedStatus);
  }, [alerts]);

  // Compute AI analysis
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

  // Chart data preparation
  const chartData = history.map((h, idx) => ({
    time: idx,
    'Tank Level (%)': parseFloat(h.tankLevel.toFixed(1)),
    'Flow Rate (L/min)': parseFloat((h.flowRate / 2).toFixed(1)), // Scale for visibility
    'Turbidity (NTU)': parseFloat(h.turbidity.toFixed(1)),
    'Chlorine (mg/L)': parseFloat(h.chlorine.toFixed(2)),
  }));

  const systemStatusLabel = status.overall === 'critical' ? '🔴 Critical' : status.overall === 'warning' ? '🟡 Warning' : '🟢 System Stable';

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f7fa', paddingBottom: '40px' }}>
      {/* ===== HEADER ===== */}
      <header style={{
        backgroundColor: '#0f766e',
        color: 'white',
        padding: '32px 0',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        marginBottom: '32px',
      }}>
        <div className="container">
          <h1 style={{ fontSize: '36px', fontWeight: '700', margin: '0 0 8px 0' }}>SafeWater OT</h1>
          <p style={{ fontSize: '16px', fontWeight: '500', margin: '0 0 8px 0', opacity: 0.9 }}>
            Community Water Monitoring & Protection – Simulation
          </p>
          <p style={{ fontSize: '13px', margin: '0', opacity: 0.8 }}>Simulated dashboard for rural water systems</p>
        </div>
      </header>

      <div className="container">
        {/* ===== OVERVIEW CARDS ===== */}
        <section style={{ marginBottom: '32px' }}>
          <h2 style={{ marginBottom: '16px' }}>System Overview</h2>
          <div className="grid-4">
            <div className="card">
              <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: '600', marginBottom: '8px' }}>COMMUNITY</div>
              <div style={{ fontSize: '14px', fontWeight: '600', marginBottom: '4px' }}>ASADA San Miguel</div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>Rural water system (simulation)</div>
            </div>
            <div className="card">
              <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: '600', marginBottom: '8px' }}>SDGs</div>
              <div style={{ fontSize: '14px', fontWeight: '600' }}>
                <span className="badge badge-info">SDG 6</span>
                <span className="badge badge-info" style={{ marginLeft: '4px' }}>SDG 9</span>
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '8px' }}>
                <span className="badge badge-info">SDG 11</span>
                <span className="badge badge-info" style={{ marginLeft: '4px' }}>SDG 13</span>
              </div>
            </div>
            <div className="card">
              <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: '600', marginBottom: '8px' }}>SYSTEM STATUS</div>
              <div style={{ fontSize: '20px', fontWeight: '700', color: getStatusColor(status.overall) }}>
                {systemStatusLabel}
              </div>
            </div>
            <div className="card">
              <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: '600', marginBottom: '8px' }}>AI ANALYSIS TIME</div>
              <div style={{ fontSize: '13px', fontWeight: '600' }}>Updated every 2 seconds</div>
              <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>Last check: now</div>
            </div>
          </div>
        </section>

        {/* ===== TANK SIMULATION PANEL ===== */}
        <TankSimulationPanel tanks={tanks} scenario={scenario} isContaminated={isContaminated} />

        {/* ===== SCENARIO CONTROLS ===== */}
        <section style={{ marginBottom: '32px' }}>
          <h2 style={{ marginBottom: '16px' }}>Scenario Controls</h2>
          <div className="card">
            <div style={{ marginBottom: '12px', fontSize: '13px', color: '#6b7280', fontWeight: '600' }}>
              Select a scenario to see how the system responds to different conditions:
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {(['normal', 'leak', 'pump-failure', 'contamination', 'drought'] as Scenario[]).map((s) => (
                <button
                  key={s}
                  onClick={() => handleScenarioChange(s)}
                  className={scenario === s ? 'btn btn-primary' : 'btn btn-secondary'}
                  style={{
                    textTransform: 'uppercase',
                    fontSize: '12px',
                    fontWeight: '600',
                  }}
                >
                  {s === 'normal'
                    ? 'Normal'
                    : s === 'leak'
                    ? 'Leak'
                    : s === 'pump-failure'
                    ? 'Pump Failure'
                    : s === 'contamination'
                    ? 'Contamination'
                    : 'Drought'}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ===== LIVE SENSOR DASHBOARD ===== */}
        <section style={{ marginBottom: '32px' }}>
          <h2 style={{ marginBottom: '16px' }}>Live Sensor Dashboard</h2>
          <div className="grid-5" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
            <SensorCard
              name="Tank Level"
              value={sensors.tankLevel}
              unit="%"
              status={status.tankLevel}
            />
            <SensorCard
              name="Flow Rate"
              value={sensors.flowRate}
              unit="L/min"
              status={status.flowRate}
            />
            <SensorCard
              name="Pressure"
              value={sensors.pressure}
              unit="bar"
              status={status.pressure}
            />
            <SensorCard
              name="Turbidity"
              value={sensors.turbidity}
              unit="NTU"
              status={status.turbidity}
            />
            <SensorCard
              name="Chlorine Level"
              value={sensors.chlorine}
              unit="mg/L"
              status={status.chlorine}
            />
          </div>
        </section>

        {/* ===== CHARTS SECTION ===== */}
        <section style={{ marginBottom: '32px' }}>
          <h2 style={{ marginBottom: '16px' }}>Historical Data & Trends</h2>
          <div className="grid-2">
            <div className="card" style={{ padding: '0' }}>
              <div style={{ padding: '20px', borderBottom: '1px solid #e5e7eb' }}>
                <h3 style={{ marginBottom: '0' }}>Tank Level & Flow Rate</h3>
              </div>
              {chartData.length > 1 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="time" stroke="#6b7280" />
                    <YAxis stroke="#6b7280" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#fff',
                        border: '1px solid #e5e7eb',
                        borderRadius: '4px',
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="Tank Level (%)"
                      stroke="#10b981"
                      dot={false}
                      isAnimationActive={false}
                      strokeWidth={2}
                    />
                    <Line
                      type="monotone"
                      dataKey="Flow Rate (L/min)"
                      stroke="#0f766e"
                      dot={false}
                      isAnimationActive={false}
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6b7280' }}>
                  Collecting data...
                </div>
              )}
            </div>

            <div className="card" style={{ padding: '0' }}>
              <div style={{ padding: '20px', borderBottom: '1px solid #e5e7eb' }}>
                <h3 style={{ marginBottom: '0' }}>Turbidity & Chlorine Level</h3>
              </div>
              {chartData.length > 1 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="time" stroke="#6b7280" />
                    <YAxis stroke="#6b7280" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#fff',
                        border: '1px solid #e5e7eb',
                        borderRadius: '4px',
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="Turbidity (NTU)"
                      stroke="#f59e0b"
                      dot={false}
                      isAnimationActive={false}
                      strokeWidth={2}
                    />
                    <Line
                      type="monotone"
                      dataKey="Chlorine (mg/L)"
                      stroke="#3b82f6"
                      dot={false}
                      isAnimationActive={false}
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6b7280' }}>
                  Collecting data...
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ===== ALERTS & AI ANALYSIS ===== */}
        <section style={{ marginBottom: '32px' }}>
          <h2 style={{ marginBottom: '24px' }}>Intelligence & Alerts</h2>

          {/* AI Intelligence Panel */}
          <AIIntelligencePanel analysis={aiAnalysis} />

          {/* OT Security Status */}
          <div className="card" style={{ marginBottom: '24px' }}>
            <div style={{ fontSize: '13px', fontWeight: '600', color: '#9ca3af', marginBottom: '12px', textTransform: 'uppercase' }}>
              🔒 OT Security Status
            </div>
            <p style={{ margin: '0', fontSize: '14px', lineHeight: '1.6', fontWeight: '500', color: '#d1d5db' }}>
              {otSecurityMessage}
            </p>
          </div>

          {/* Alerts Panel */}
          <div className="card">
            <div style={{ fontSize: '13px', fontWeight: '600', marginBottom: '16px', textTransform: 'uppercase', color: '#9ca3af' }}>
              📋 Active Alerts ({alerts.filter((a) => !a.resolved).length})
            </div>
            {alerts.filter((a) => !a.resolved).length === 0 ? (
              <p style={{ margin: '0', color: '#6b7280', fontSize: '13px' }}>No active alerts. System operating normally.</p>
            ) : (
              <div>
                {alerts
                  .filter((a) => !a.resolved)
                  .map((alert) => (
                    <AlertItem key={alert.id} alert={alert} onResolve={resolveAlert} />
                  ))}
              </div>
            )}
            {alerts.filter((a) => a.resolved).length > 0 && (
              <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid #374151' }}>
                <div style={{ fontSize: '12px', fontWeight: '600', color: '#9ca3af', marginBottom: '12px', textTransform: 'uppercase' }}>
                  ✓ Resolved Alerts ({alerts.filter((a) => a.resolved).length})
                </div>
                <div>
                  {alerts
                    .filter((a) => a.resolved)
                    .map((alert) => (
                      <AlertItem key={alert.id} alert={alert} />
                    ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* ===== FOOTER ===== */}
      <footer style={{
        backgroundColor: '#1f2937',
        color: '#d1d5db',
        padding: '24px 0',
        marginTop: '64px',
        borderTop: '1px solid #374151',
      }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <p style={{ margin: '0 0 8px 0', fontSize: '14px', fontWeight: '600' }}>SafeWater OT – Demo Simulation</p>
          <p style={{ margin: '0', fontSize: '12px' }}>For academic and competition use only</p>
          <p style={{ margin: '12px 0 0 0', fontSize: '12px', color: '#9ca3af' }}>Learn more: Coming soon</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
