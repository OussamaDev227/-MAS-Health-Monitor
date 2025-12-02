/**
 * Sleep Agent - Monitors sleep patterns and quality
 */

import { AbstractAgent } from '../base/Agent';
import { AgentType, EventKind } from '../../models/EventTypes';
import { MessageBus } from '../../messaging/MessageBus';
import { Logger } from '../../logging/Logger';
import { SleepDecisionTree } from '../../reasoning/SleepDecisionTree';
import { SleepSummary, HealthStatus } from '../../models/DomainModels';
import { SleepClassification } from '../../models/EventTypes';

/**
 * Sleep Agent implementation
 */
export class SleepAgent extends AbstractAgent {
  private readonly decisionTree: SleepDecisionTree;
  private anomalyCount: number = 0;

  constructor(id: string, messageBus: MessageBus, logger: Logger) {
    super(id, AgentType.SLEEP, messageBus, logger);
    this.decisionTree = new SleepDecisionTree();
  }

  protected registerSubscriptions(): void {
    // Subscribe to sleep summary events
    this.registerSubscription<SleepSummary>(
      EventKind.SLEEP_SUMMARY,
      this.handleSleepSummary.bind(this)
    );
  }

  /**
   * Handle incoming sleep summaries
   */
  private async handleSleepSummary(summary: SleepSummary): Promise<void> {
    if (!this.isRunning()) {
      return;
    }

    this.logger.debug('Received sleep summary', {
      totalHours: summary.totalHours,
      date: summary.date
    });

    // Classify using decision tree
    const classification = this.decisionTree.classify(summary);

    // Create health status
    const status: HealthStatus = {
      agentId: this.id,
      timestamp: Date.now(),
      classification,
      details: {
        totalHours: summary.totalHours,
        deepSleepHours: summary.deepSleepHours,
        remSleepHours: summary.remSleepHours,
        interruptions: summary.interruptions,
        sleepQuality: summary.sleepQuality
      }
    };

    // Publish status event
    this.publish(EventKind.SLEEP_STATUS, status);

    // Track anomalies (poor or critical sleep)
    if (classification === SleepClassification.POOR || classification === SleepClassification.CRITICAL) {
      this.anomalyCount++;
      this.logger.warn(`Sleep quality issue detected: ${classification}`, {
        totalHours: summary.totalHours,
        classification
      });
    } else {
      this.logger.info('Sleep quality acceptable', {
        classification,
        totalHours: summary.totalHours
      });
    }
  }

  /**
   * Get current anomaly count
   */
  getAnomalyCount(): number {
    return this.anomalyCount;
  }

  /**
   * Reset anomaly count
   */
  resetAnomalyCount(): void {
    this.anomalyCount = 0;
  }
}

