# SafeWater OT - Documentation Guide

Welcome to the complete technical documentation for the SafeWater OT water monitoring system. This guide will help you understand every aspect of the application.

## 📚 Documentation Files

### 1. **DOCUMENTATION.md** - Complete Technical Reference
**Start here for comprehensive understanding**

- Project overview and purpose
- Complete technology stack breakdown
- Full architecture diagrams
- All 5 scenarios explained in detail
- Alert system lifecycle
- Historical charting system
- Full AI Intelligence Engine explanation
- Component structure and hierarchy
- State management details
- Installation and running instructions

**Best for:** Understanding the entire system, getting up to speed, reference material

---

### 2. **ARCHITECTURE.md** - Quick Reference & System Design
**Start here for a quick overview**

- System architecture diagram
- Technology stack table
- Data flow diagrams (single update cycle)
- State management quick reference
- AI algorithm pseudocode
- Component descriptions
- Event flow examples (user interactions)
- Performance characteristics
- Deployment instructions
- Future extensibility notes

**Best for:** Quick lookups, system design reviews, technical discussions

---

### 3. **AI_ENGINE.md** - Detailed AI Analysis System
**Start here to understand the intelligent decision support**

- AI core philosophy ("Transform Data into Insight")
- Complete AI result structure
- Risk score calculation algorithm (with examples)
- Risk level mapping
- Confidence assessment logic
- Content generation (headline, explanation, factors, actions)
- Time-to-critical forecast algorithm
- Integration with simulation state
- UI presentation details
- 3 detailed scenario examples
- Performance characteristics
- Limitations and future enhancements
- Testing procedures

**Best for:** Understanding AI behavior, testing AI logic, extending AI capabilities

---

## 🎯 Quick Navigation by Topic

### Understanding the Application
- **What does SafeWater OT do?** → DOCUMENTATION.md: Project Overview
- **What are all the features?** → DOCUMENTATION.md: Core Features
- **How is it structured?** → ARCHITECTURE.md: System Architecture

### Getting Started
- **How do I run it?** → DOCUMENTATION.md: Installation & Running
- **What do I need installed?** → DOCUMENTATION.md: Prerequisites
- **How do I deploy it?** → ARCHITECTURE.md: Deployment

### Technology Details
- **What tech is used?** → DOCUMENTATION.md: Technology Stack
- **What's in the tech stack?** → ARCHITECTURE.md: Technology Stack (table)
- **How are components structured?** → DOCUMENTATION.md: Component Structure

### Scenarios
- **What scenarios exist?** → DOCUMENTATION.md: Scenario System
- **How do scenarios work?** → ARCHITECTURE.md: Event Flow (Scenario)
- **What happens in each scenario?** → DOCUMENTATION.md: Core Features (Scenario details)

### Alerts & Monitoring
- **How do alerts work?** → DOCUMENTATION.md: Core Features (Alert System)
- **What's an alert lifecycle?** → DOCUMENTATION.md: Core Features (with diagram)
- **Which alerts exist?** → DOCUMENTATION.md: Core Features (Alert Types table)

### AI & Intelligence
- **What's the AI engine?** → AI_ENGINE.md: Overview
- **How does AI scoring work?** → AI_ENGINE.md: Risk Score Calculation
- **What's a risk score?** → AI_ENGINE.md: Risk Score Calculation (detailed)
- **How do recommendations get generated?** → AI_ENGINE.md: Content Generation
- **Examples of AI output?** → AI_ENGINE.md: Example Scenarios

### State & Data Flow
- **How does state work?** → DOCUMENTATION.md: State Management
- **What state variables exist?** → ARCHITECTURE.md: State Management (Core variables)
- **How is data flowing?** → ARCHITECTURE.md: Data Flow (Update cycles)
- **What triggers updates?** → ARCHITECTURE.md: Event Flow

### Sensors & Simulation
- **How many sensors?** → DOCUMENTATION.md: Real-Time Sensor Simulation
- **What sensors exist?** → DOCUMENTATION.md: Real-Time Sensor Simulation (table)
- **How are sensor values generated?** → DOCUMENTATION.md: Generation Algorithm
- **How does the tank system work?** → DOCUMENTATION.md: 3-Tank Distribution System

### UI & Visualization
- **What UI components exist?** → DOCUMENTATION.md: Component Structure
- **How is the AI panel designed?** → AI_ENGINE.md: UI Presentation
- **What's the color scheme?** → DOCUMENTATION.md: Professional dark-themed UI
- **How are charts rendered?** → DOCUMENTATION.md: Historical Data & Charting

### Performance & Optimization
- **How fast is it?** → ARCHITECTURE.md: Performance Characteristics
- **What optimizations are used?** → DOCUMENTATION.md: Performance Optimizations
- **How often does AI compute?** → AI_ENGINE.md: Computation Trigger

### Extending the System
- **How do I add a new scenario?** → ARCHITECTURE.md: Future Extensibility (Easy to Add)
- **How do I add a new sensor?** → ARCHITECTURE.md: Future Extensibility (Easy to Add)
- **How complex is adding a database?** → ARCHITECTURE.md: Future Extensibility (Moderate Effort)

---

## 📖 Reading Paths

### Path 1: "I want to understand everything" (1-2 hours)
1. DOCUMENTATION.md: Project Overview
2. DOCUMENTATION.md: Technology Stack
3. ARCHITECTURE.md: System Architecture Diagram
4. DOCUMENTATION.md: Architecture section
5. DOCUMENTATION.md: Core Features (all subsections)
6. DOCUMENTATION.md: State Management
7. AI_ENGINE.md: Overview + Risk Score Calculation
8. DOCUMENTATION.md: Installation & Running

### Path 2: "I just want to run it" (15 minutes)
1. DOCUMENTATION.md: Installation & Running
2. Run: `npm install && npm run dev`
3. Open: http://localhost:5173
4. Done! Experiment in browser

### Path 3: "I want to understand the AI" (30-45 minutes)
1. AI_ENGINE.md: Overview
2. AI_ENGINE.md: Core Philosophy
3. AI_ENGINE.md: Computation Algorithm (all stages)
4. AI_ENGINE.md: Example Scenarios
5. AI_ENGINE.md: Testing the AI Engine

### Path 4: "I want to debug/extend it" (1-2 hours)
1. ARCHITECTURE.md: System Architecture Diagram
2. ARCHITECTURE.md: Data Flow (Single Update Cycle)
3. DOCUMENTATION.md: State Management
4. ARCHITECTURE.md: Components (brief descriptions)
5. DOCUMENTATION.md: Component Structure (detailed)
6. ARCHITECTURE.md: Event Flow (detailed examples)
7. AI_ENGINE.md: Integration with Simulation State

### Path 5: "I want to add features" (2-3 hours)
1. All of Path 4
2. ARCHITECTURE.md: Future Extensibility
3. Review relevant section of DOCUMENTATION.md for that feature
4. Study similar feature in src/App.tsx
5. Implement following same patterns

---

## 🔍 Key Concepts Explained

### Risk Score (0-100)
- **What:** A deterministic numerical assessment of system risk
- **How:** Calculated from alerts, sensors, tanks, and trends
- **Why:** Gives quick quantitative view of danger level
- **Find:** AI_ENGINE.md: Risk Score Calculation

### Risk Level (Low/Medium/High)
- **What:** Categorical mapping of risk score
- **How:** 0-25=Low, 26-60=Medium, 61-100=High
- **Why:** Human-friendly assessment
- **Find:** AI_ENGINE.md: Risk Level Mapping

### Confidence (Low/Medium/High)
- **What:** How sure the system is about its assessment
- **How:** Based on number of signals and duration of anomaly
- **Why:** Distinguishes between proven vs. suspected issues
- **Find:** AI_ENGINE.md: Confidence Assessment

### Key Factors
- **What:** Data-driven bullets explaining why risk is high
- **How:** Generated from current sensor values and tank states
- **Why:** Operators can understand the reasoning
- **Find:** AI_ENGINE.md: Key Factors

### Recommended Actions
- **What:** Specific guidance on what to do
- **How:** Generated based on scenario and risk level
- **Why:** Operators don't have to figure out response alone
- **Find:** AI_ENGINE.md: Recommended Actions

### Time-to-Critical
- **What:** Forecast of how long until Tank C reaches 20%
- **How:** Linear extrapolation of recent drop rate
- **Why:** Operators can prioritize urgent issues
- **Find:** AI_ENGINE.md: Time-to-Critical Forecast

### Scenario
- **What:** The simulated failure mode (Normal/Leak/Pump/etc.)
- **How:** User selects via buttons; affects all generation logic
- **Why:** Different failures require different handling
- **Find:** DOCUMENTATION.md: Scenario System

### Alert
- **What:** A notification of a threshold violation
- **How:** Generated when sensor exceeds safe range
- **Why:** Immediate alert of problems
- **Find:** DOCUMENTATION.md: Core Features (Alert System)

---

## 🛠️ Technology Stack Quick Reference

| Component | Technology | Version | Purpose |
|-----------|-----------|---------|---------|
| Framework | React | 18.x | UI rendering |
| Language | TypeScript | 5.3 | Type safety |
| Build Tool | Vite | 5.x | Dev + production |
| Charting | Recharts | 2.10.x | Time-series visualization |
| Styling | Plain CSS | - | Dark theme |
| Runtime | Node.js | 16+ | Development environment |

---

## 📊 File Organization

```
SafeWater OT/
├── DOCUMENTATION.md          ← Comprehensive reference
├── ARCHITECTURE.md           ← Quick reference + design
├── AI_ENGINE.md             ← AI system details
├── src/
│   ├── App.tsx              ← All application logic (~1400 lines)
│   ├── index.css            ← Dark theme styles
│   └── main.tsx             ← React 18 entry
├── index.html               ← Vite template
├── package.json             ← Dependencies
├── tsconfig.json            ← TypeScript config
└── vite.config.ts          ← Vite config
```

---

## 💡 Key Insights

### Architecture Philosophy
- **Single-file component** (App.tsx) - Easy to understand the whole system
- **No database** - Pure simulation, no backend needed
- **Pure functions** - Deterministic AI, no randomness in logic
- **Dark theme** - Professional control room aesthetic
- **Real-time updates** - 1-2 second cycles for live feel

### AI Philosophy
- **Rule-based** not ML - Explainable, deterministic, no blackbox
- **Multi-signal** - Uses alerts, sensors, tanks, trends (not just one)
- **Confidence-aware** - Distinguishes proven vs. suspected issues
- **Action-oriented** - Generates specific recommendations
- **Scenario-aware** - Different logic for different failure modes

### Simulation Philosophy
- **Momentum-based** - Smooth realistic changes, not random jumps
- **Scenario-driven** - Behavior changes when scenario changes
- **Tank-coupled** - Tanks drive sensors (not independent)
- **History-tracking** - Keeps 60 readings for charting and analysis

---

## ❓ FAQ

**Q: Where do I start to understand this?**  
A: DOCUMENTATION.md: Project Overview, then Technology Stack.

**Q: How do I run it locally?**  
A: DOCUMENTATION.md: Installation & Running

**Q: How does the AI work?**  
A: AI_ENGINE.md: Computation Algorithm (all 5 stages)

**Q: Can I add a new scenario?**  
A: Yes! It's marked as "Easy to Add" in ARCHITECTURE.md: Future Extensibility

**Q: Can I use real sensor data?**  
A: Yes! Replace the setInterval simulation with API calls (marked "Moderate Effort")

**Q: Is the AI machine learning?**  
A: No, it's rule-based. See AI_ENGINE.md: Overview for philosophy.

**Q: How often does the AI recalculate?**  
A: Every 1-2 seconds or when state changes. See AI_ENGINE.md: Computation Trigger

**Q: Can I change the alert thresholds?**  
A: Currently no, but it's marked "Moderate Effort" to add. ARCHITECTURE.md: Future Extensibility

**Q: How do I deploy this?**  
A: Run `npm run build`, then deploy the `dist/` folder. See ARCHITECTURE.md: Deployment

**Q: What's the performance impact of the AI?**  
A: Negligible (<5ms per computation). See AI_ENGINE.md: Performance Characteristics

---

## 📝 Document Versions

| Document | Version | Last Updated | Status |
|----------|---------|--------------|--------|
| DOCUMENTATION.md | 1.0 | Nov 14, 2025 | Complete |
| ARCHITECTURE.md | 1.0 | Nov 14, 2025 | Complete |
| AI_ENGINE.md | 1.0 | Nov 14, 2025 | Complete |

---

## 🎓 Educational Use

This documentation and the SafeWater OT system are great resources for learning:

- **React Hooks** - useState, useEffect, useCallback patterns
- **TypeScript** - Interfaces, types, discriminated unions
- **State Management** - Functional updates, useEffect dependencies
- **Algorithm Design** - Risk scoring, confidence assessment
- **UI/UX** - Dark theme, responsive design, accessibility
- **Systems Design** - Architecture, data flow, event handling
- **Real-time Simulation** - Sensor generation, scenario behaviors

---

## 📞 Support

For questions about:
- **Installation:** See DOCUMENTATION.md: Installation & Running
- **Architecture:** See ARCHITECTURE.md: System Architecture Diagram
- **AI Logic:** See AI_ENGINE.md: Computation Algorithm
- **Specific Feature:** Use the navigation guide above to find relevant section

---

**Happy learning! 🚀**
