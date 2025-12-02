# Multi-Agent System for Remote Health Monitoring

A production-ready TypeScript implementation of a Multi-Agent System (MAS) for remote health monitoring using decision-tree-based reasoning. The system consists of multiple specialized agents that monitor different aspects of patient health and collaborate to detect health risks.

## Architecture Overview

The system follows a modular, event-driven architecture with the following components:

### Agents

1. **HeartRateAgent** - Monitors heart rate data and detects anomalies (tachycardia, bradycardia, irregular patterns)
2. **SleepAgent** - Analyzes sleep patterns and quality metrics
3. **NutritionAgent** - Tracks meals, caloric intake, and nutritional patterns
4. **CoordinatorAgent** - Fuses data from monitoring agents and makes global health risk assessments
5. **DoctorAgent** - Receives alerts and determines appropriate medical interventions

### Decision Trees

Each agent uses a decision tree for classification:

- **HeartRateDecisionTree** - Classifies heart rate samples into normal, elevated, tachycardia, bradycardia, irregular, or anomaly
- **SleepDecisionTree** - Classifies sleep quality into excellent, good, fair, poor, or critical
- **NutritionDecisionTree** - Classifies nutrition patterns into excellent, good, fair, poor, or critical
- **CoordinatorDecisionTree** - Fuses agent classifications to determine global health risk levels (low, moderate, high, critical)
- **DoctorAggregationLogic** - Maps risk assessments to actionable alerts (info, warning, contact patient, escalate emergency)

### Communication Pattern

The system uses an **in-memory pub/sub event bus** for asynchronous agent-to-agent communication:

- Agents publish events to the bus when they detect status changes or anomalies
- Agents subscribe to relevant event types they need to monitor
- The event bus dispatches events asynchronously using `setImmediate` for non-blocking operation
- The architecture is designed to be easily extensible to external message brokers (RabbitMQ, Kafka, etc.) by implementing the `MessageBus` interface

### Event Flow

```
Sensor Data → Monitoring Agents → Coordinator Agent → Doctor Agent
     ↓              ↓                    ↓                ↓
[Heart Rate]  [HeartRateAgent]    [CoordinatorAgent]  [DoctorAgent]
[Sleep Data]  [SleepAgent]        [Risk Assessment]   [Alerts]
[Nutrition]   [NutritionAgent]    [Global Decision]   [Actions]
```

## Project Structure

```
mas-remote-health-monitoring/
├── src/
│   ├── agents/              # Agent implementations
│   │   ├── base/           # Base agent interfaces and abstract classes
│   │   ├── heart-rate/     # HeartRateAgent
│   │   ├── sleep/          # SleepAgent
│   │   ├── nutrition/      # NutritionAgent
│   │   ├── coordinator/    # CoordinatorAgent
│   │   └── doctor/         # DoctorAgent
│   ├── reasoning/          # Decision tree implementations
│   │   ├── DecisionTree.ts
│   │   ├── HeartRateDecisionTree.ts
│   │   ├── SleepDecisionTree.ts
│   │   ├── NutritionDecisionTree.ts
│   │   ├── CoordinatorDecisionTree.ts
│   │   └── DoctorAggregationLogic.ts
│   ├── messaging/          # Communication layer
│   │   ├── MessageBus.ts
│   │   └── InMemoryEventBus.ts
│   ├── models/             # Domain models and types
│   │   ├── EventTypes.ts
│   │   ├── DomainModels.ts
│   │   └── Messages.ts
│   ├── config/             # Configuration and thresholds
│   │   └── Thresholds.ts
│   ├── logging/            # Logging and visualization
│   │   ├── Logger.ts
│   │   └── FlowVisualizer.ts
│   ├── simulation/         # Simulation and testing
│   │   ├── MockDataGenerators.ts
│   │   └── ScenarioRunner.ts
│   └── index.ts            # Main entry point
├── package.json
├── tsconfig.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Clone the repository or navigate to the project directory
2. Install dependencies:

```bash
npm install
```

### Building

Compile TypeScript to JavaScript:

```bash
npm run build
```

### Running the Simulation

Run the example health risk detection scenario:

```bash
npm start
```

Or run directly with ts-node (for development):

```bash
npm run dev
```

## Example Scenario

The simulation demonstrates a complete health risk detection flow:

1. **Phase 1: Baseline** - Normal health patterns (2 days)
   - Normal heart rate (70-80 BPM)
   - Good sleep quality (7-8.5 hours)
   - Healthy nutrition patterns

2. **Phase 2: Early Warning** - Declining health (2 days)
   - Elevated heart rate (95-110 BPM)
   - Poor sleep quality (5-6.5 hours)
   - Suboptimal nutrition

3. **Phase 3: Critical Risk** - Health crisis (2 days)
   - Tachycardia (110-140 BPM)
   - Critical sleep deprivation (3-4.5 hours)
   - Poor nutrition with high sugar intake

The system detects the escalating risk and generates appropriate alerts:
- Coordinator identifies HIGH or CRITICAL risk levels
- Doctor agent generates alerts (WARNING, CONTACT_PATIENT, or ESCALATE_EMERGENCY)
- Flow visualizer shows the complete event timeline

## Extending the System

### Adding a New Agent

To add a new monitoring agent:

1. **Create a decision tree** in `src/reasoning/`:
   ```typescript
   export class NewAgentDecisionTree implements DecisionTree<InputType, OutputType> {
     classify(input: InputType): OutputType {
       // Your classification logic
     }
   }
   ```

2. **Implement the agent** in `src/agents/new-agent/`:
   ```typescript
   export class NewAgent extends AbstractAgent {
     private readonly decisionTree: NewAgentDecisionTree;
     
     constructor(id: string, messageBus: MessageBus, logger: Logger) {
       super(id, AgentType.NEW_AGENT, messageBus, logger);
       this.decisionTree = new NewAgentDecisionTree();
     }
     
     protected registerSubscriptions(): void {
       // Subscribe to relevant events
       this.registerSubscription<InputType>(
         EventKind.INPUT_EVENT,
         this.handleInput.bind(this)
       );
     }
     
     private async handleInput(input: InputType): Promise<void> {
       const classification = this.decisionTree.classify(input);
       // Publish status events
       this.publish(EventKind.NEW_AGENT_STATUS, status);
     }
   }
   ```

3. **Update event types** in `src/models/EventTypes.ts`:
   - Add new `AgentType` enum value
   - Add new `EventKind` enum values for your agent's events

4. **Register the agent** in `src/simulation/ScenarioRunner.ts`:
   - Create instance in constructor
   - Start/stop in scenario methods

5. **Update CoordinatorAgent** to subscribe to your agent's status events and include them in risk assessment

### Replacing the Event Bus

To use an external message broker (e.g., RabbitMQ, Kafka):

1. Implement the `MessageBus` interface:
   ```typescript
   export class RabbitMQEventBus implements MessageBus {
     publish<T>(eventKind: string, payload: T): void {
       // Publish to RabbitMQ
     }
     
     subscribe<T>(eventKind: string, handler: (payload: T) => void): Subscription {
       // Subscribe to RabbitMQ queue
     }
     
     getSubscriberCount(eventKind: string): number {
       // Return subscriber count
     }
   }
   ```

2. Replace `InMemoryEventBus` with your implementation in `src/index.ts`

### Customizing Decision Trees

Decision trees can be customized by:

1. **Modifying thresholds** in `src/config/Thresholds.ts`
2. **Updating tree logic** in the respective decision tree classes
3. **Using ML-based trees** - Replace rule-based trees with ML models that implement the `DecisionTree<Input, Output>` interface

## Configuration

Health monitoring thresholds are defined in `src/config/Thresholds.ts`:

- **HeartRateThresholds** - BPM ranges, variability limits
- **SleepThresholds** - Hours, sleep stage percentages, interruption limits
- **NutritionThresholds** - Calorie ranges, macro limits, meal timing
- **RiskThresholds** - Anomaly counts and time windows for risk levels

Adjust these values to match your clinical requirements.

## Logging and Visualization

The system includes:

- **Structured logging** with levels (DEBUG, INFO, WARN, ERROR) and contextual metadata
- **Flow visualization** that tracks all events through the system and displays a timeline
- **Event summaries** showing event counts by type

## Design Principles

1. **Modularity** - Each agent is self-contained with clear interfaces
2. **Extensibility** - Easy to add new agents or replace components
3. **Type Safety** - Full TypeScript typing throughout
4. **Separation of Concerns** - Decision trees, agents, messaging, and simulation are separate
5. **Testability** - Components can be tested in isolation
6. **Production-Ready** - Error handling, logging, and graceful shutdown

## Future Enhancements

Potential improvements:

- Persistence layer for storing health data and alerts
- Real-time dashboard for monitoring agent status
- Machine learning models for decision trees
- Integration with wearable device APIs
- Multi-patient support with patient management
- Alert routing to different doctor roles
- Historical trend analysis
- Configurable alert rules per patient profile

## License

MIT

## Contributing

This is a reference implementation. Feel free to extend and adapt it for your use case.

