/**
 * Doctor Agent - Receives alerts and aggregates decisions for medical intervention
 */

import { AbstractAgent } from '../base/Agent';
import { AgentType, EventKind } from '../../models/EventTypes';
import { MessageBus } from '../../messaging/MessageBus';
import { Logger } from '../../logging/Logger';
import { DoctorAggregationLogic, DoctorInput, DoctorOutput } from '../../reasoning/DoctorAggregationLogic';
import { HealthRiskAssessment, HealthAlert } from '../../models/DomainModels';

/**
 * Doctor Agent implementation
 */
export class DoctorAgent extends AbstractAgent {
  private readonly aggregationLogic: DoctorAggregationLogic;
  private alertHistory: HealthAlert[] = [];
  private readonly maxHistorySize: number = 100;

  constructor(id: string, messageBus: MessageBus, logger: Logger) {
    super(id, AgentType.DOCTOR, messageBus, logger);
    this.aggregationLogic = new DoctorAggregationLogic();
  }

  protected registerSubscriptions(): void {
    // Subscribe to health risk events from coordinator
    this.registerSubscription<HealthRiskAssessment>(
      EventKind.HEALTH_RISK,
      this.handleHealthRisk.bind(this)
    );

    // Also subscribe to coordinator decisions for comprehensive monitoring
    this.registerSubscription<HealthRiskAssessment>(
      EventKind.COORDINATOR_DECISION,
      this.handleCoordinatorDecision.bind(this)
    );
  }

  /**
   * Handle health risk events (moderate or higher risk)
   */
  private async handleHealthRisk(assessment: HealthRiskAssessment): Promise<void> {
    if (!this.isRunning()) {
      return;
    }

    this.logger.info('Received health risk assessment', {
      riskLevel: assessment.riskLevel,
      urgency: assessment.urgency
    });

    await this.processRiskAssessment(assessment);
  }

  /**
   * Handle coordinator decisions (all risk levels)
   */
  private async handleCoordinatorDecision(assessment: HealthRiskAssessment): Promise<void> {
    if (!this.isRunning()) {
      return;
    }

    // Only process if it's a significant risk (not just low risk routine updates)
    if (assessment.riskLevel !== 'LOW') {
      await this.processRiskAssessment(assessment);
    }
  }

  /**
   * Process risk assessment and generate doctor alert
   */
  private async processRiskAssessment(assessment: HealthRiskAssessment): Promise<void> {
    // Prepare input for doctor aggregation logic
    const input: DoctorInput = {
      riskAssessment: assessment,
      patientHistory: {
        previousAlerts: this.alertHistory.length,
        lastAlertTime: this.alertHistory.length > 0 
          ? this.alertHistory[this.alertHistory.length - 1].timestamp 
          : undefined
      }
    };

    // Classify using aggregation logic
    const output: DoctorOutput = this.aggregationLogic.classify(input);

    // Create health alert
    const alert: HealthAlert = {
      alertType: output.alertType,
      timestamp: Date.now(),
      patientId: 'PATIENT_001', // In real system, this would come from context
      message: output.message,
      riskLevel: assessment.riskLevel,
      sourceAgents: this.extractSourceAgents(assessment),
      recommendedAction: output.recommendedAction
    };

    // Add to history
    this.alertHistory.push(alert);
    if (this.alertHistory.length > this.maxHistorySize) {
      this.alertHistory.shift(); // Remove oldest
    }

    // Publish doctor alert
    this.publish(EventKind.DOCTOR_ALERT, alert);

    // Log based on alert type
    switch (output.alertType) {
      case 'ESCALATE_EMERGENCY':
        this.logger.error('EMERGENCY ALERT', {
          message: output.message,
          riskLevel: assessment.riskLevel
        });
        break;
      case 'CONTACT_PATIENT':
        this.logger.warn('PATIENT CONTACT REQUIRED', {
          message: output.message,
          riskLevel: assessment.riskLevel
        });
        break;
      case 'WARNING':
        this.logger.warn('WARNING ALERT', {
          message: output.message,
          riskLevel: assessment.riskLevel
        });
        break;
      default:
        this.logger.info('INFO ALERT', {
          message: output.message,
          riskLevel: assessment.riskLevel
        });
    }
  }

  /**
   * Extract source agent IDs from contributing factors
   */
  private extractSourceAgents(assessment: HealthRiskAssessment): string[] {
    const agents: string[] = [];
    
    for (const factor of assessment.contributingFactors) {
      if (factor.toLowerCase().includes('heart')) {
        agents.push('HeartRateAgent');
      }
      if (factor.toLowerCase().includes('sleep')) {
        agents.push('SleepAgent');
      }
      if (factor.toLowerCase().includes('nutrition')) {
        agents.push('NutritionAgent');
      }
    }

    // Remove duplicates
    return [...new Set(agents)];
  }

  /**
   * Get alert history
   */
  getAlertHistory(): HealthAlert[] {
    return [...this.alertHistory];
  }
}

