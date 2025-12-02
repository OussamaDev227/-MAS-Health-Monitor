/**
 * Coordinator Agent - Fuses data from other agents and makes global decisions
 */

import { AbstractAgent } from '../base/Agent';
import { AgentType, EventKind, HealthRiskLevel } from '../../models/EventTypes';
import { MessageBus } from '../../messaging/MessageBus';
import { Logger } from '../../logging/Logger';
import { CoordinatorDecisionTree, CoordinatorInput, CoordinatorOutput } from '../../reasoning/CoordinatorDecisionTree';
import { HealthStatus, HealthRiskAssessment } from '../../models/DomainModels';
import { HeartRateClassification, SleepClassification, NutritionClassification } from '../../models/EventTypes';
import { RiskThresholds } from '../../config/Thresholds';

/**
 * Coordinator Agent implementation
 */
export class CoordinatorAgent extends AbstractAgent {
  private readonly decisionTree: CoordinatorDecisionTree;
  private recentStatuses: {
    heartRate?: HeartRateClassification;
    sleep?: SleepClassification;
    nutrition?: NutritionClassification;
  } = {};
  private recentAnomalies: Array<{ timestamp: number; agentId: string }> = [];
  private lastDecisionTime: number = 0;
  private readonly decisionIntervalMs: number = 5000; // Make decisions every 5 seconds

  constructor(id: string, messageBus: MessageBus, logger: Logger) {
    super(id, AgentType.COORDINATOR, messageBus, logger);
    this.decisionTree = new CoordinatorDecisionTree();
  }

  protected registerSubscriptions(): void {
    // Subscribe to status events from all monitoring agents
    this.registerSubscription<HealthStatus>(
      EventKind.HEART_RATE_STATUS,
      this.handleHeartRateStatus.bind(this)
    );

    this.registerSubscription<HealthStatus>(
      EventKind.SLEEP_STATUS,
      this.handleSleepStatus.bind(this)
    );

    this.registerSubscription<HealthStatus>(
      EventKind.NUTRITION_STATUS,
      this.handleNutritionStatus.bind(this)
    );

    // Also subscribe to anomaly events to track them
    this.registerSubscription<HealthStatus>(
      EventKind.HEART_RATE_ANOMALY,
      this.handleAnomaly.bind(this)
    );
  }

  /**
   * Handle heart rate status updates
   */
  private async handleHeartRateStatus(status: HealthStatus): Promise<void> {
    if (!this.isRunning()) {
      return;
    }

    this.recentStatuses.heartRate = status.classification as HeartRateClassification;
    this.logger.debug('Updated heart rate status', { classification: status.classification });
    this.triggerDecision();
  }

  /**
   * Handle sleep status updates
   */
  private async handleSleepStatus(status: HealthStatus): Promise<void> {
    if (!this.isRunning()) {
      return;
    }

    this.recentStatuses.sleep = status.classification as SleepClassification;
    this.logger.debug('Updated sleep status', { classification: status.classification });
    this.triggerDecision();
  }

  /**
   * Handle nutrition status updates
   */
  private async handleNutritionStatus(status: HealthStatus): Promise<void> {
    if (!this.isRunning()) {
      return;
    }

    this.recentStatuses.nutrition = status.classification as NutritionClassification;
    this.logger.debug('Updated nutrition status', { classification: status.classification });
    this.triggerDecision();
  }

  /**
   * Handle anomaly events
   */
  private async handleAnomaly(status: HealthStatus): Promise<void> {
    if (!this.isRunning()) {
      return;
    }

    const now = Date.now();
    this.recentAnomalies.push({
      timestamp: now,
      agentId: status.agentId
    });

    // Clean up old anomalies outside the window
    const cutoff = now - RiskThresholds.ANOMALY_WINDOW_MS;
    this.recentAnomalies = this.recentAnomalies.filter(a => a.timestamp > cutoff);

    this.logger.debug('Anomaly recorded', {
      agentId: status.agentId,
      totalAnomalies: this.recentAnomalies.length
    });
  }

  /**
   * Trigger a decision evaluation (throttled)
   */
  private triggerDecision(): void {
    const now = Date.now();
    if (now - this.lastDecisionTime < this.decisionIntervalMs) {
      return; // Throttle decisions
    }

    this.lastDecisionTime = now;
    this.evaluateGlobalRisk();
  }

  /**
   * Evaluate global health risk using decision tree
   */
  private evaluateGlobalRisk(): void {
    // Prepare input for decision tree
    const input: CoordinatorInput = {
      heartRateStatus: this.recentStatuses.heartRate,
      sleepStatus: this.recentStatuses.sleep,
      nutritionStatus: this.recentStatuses.nutrition,
      recentAnomalies: this.recentAnomalies.length,
      timeWindowMs: RiskThresholds.ANOMALY_WINDOW_MS
    };

    // Classify using decision tree
    const output: CoordinatorOutput = this.decisionTree.classify(input);

    // Create health risk assessment
    const assessment: HealthRiskAssessment = {
      riskLevel: output.riskLevel,
      timestamp: Date.now(),
      contributingFactors: output.contributingFactors,
      urgency: output.urgency,
      recommendations: this.generateRecommendations(output)
    };

    // Publish coordinator decision
    this.publish(EventKind.COORDINATOR_DECISION, assessment);

    // If risk is moderate or higher, also publish health risk event
    if (output.riskLevel !== HealthRiskLevel.LOW) {
      this.publish(EventKind.HEALTH_RISK, assessment);
      this.logger.warn('Health risk detected', {
        riskLevel: output.riskLevel,
        urgency: output.urgency,
        factors: output.contributingFactors
      });
    } else {
      this.logger.info('Health status: Low risk', {
        factors: output.contributingFactors
      });
    }
  }

  /**
   * Generate recommendations based on risk assessment
   */
  private generateRecommendations(output: CoordinatorOutput): string[] {
    const recommendations: string[] = [];

    if (this.recentStatuses.heartRate === HeartRateClassification.TACHYCARDIA ||
        this.recentStatuses.heartRate === HeartRateClassification.BRADYCARDIA) {
      recommendations.push('Consult cardiologist for heart rate abnormalities');
    }

    if (this.recentStatuses.sleep === SleepClassification.POOR ||
        this.recentStatuses.sleep === SleepClassification.CRITICAL) {
      recommendations.push('Improve sleep hygiene and consider sleep study');
    }

    if (this.recentStatuses.nutrition === NutritionClassification.POOR ||
        this.recentStatuses.nutrition === NutritionClassification.CRITICAL) {
      recommendations.push('Consult nutritionist and improve dietary patterns');
    }

    if (output.riskLevel === HealthRiskLevel.HIGH || output.riskLevel === HealthRiskLevel.CRITICAL) {
      recommendations.push('Schedule immediate medical consultation');
    }

    return recommendations;
  }
}

