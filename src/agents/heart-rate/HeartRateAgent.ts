/**
 * Heart Rate Agent - Monitors heart rate and detects anomalies
 */

import { AbstractAgent } from '../base/Agent';
import { AgentType, EventKind } from '../../models/EventTypes';
import { MessageBus } from '../../messaging/MessageBus';
import { Logger } from '../../logging/Logger';
import { HeartRateDecisionTree } from '../../reasoning/HeartRateDecisionTree';
import { HeartRateSample, HealthStatus } from '../../models/DomainModels';
import { HeartRateClassification } from '../../models/EventTypes';

/**
 * Heart Rate Agent implementation
 */
export class HeartRateAgent extends AbstractAgent {
  private readonly decisionTree: HeartRateDecisionTree;
  private anomalyCount: number = 0;

  constructor(id: string, messageBus: MessageBus, logger: Logger) {
    super(id, AgentType.HEART_RATE, messageBus, logger);
    this.decisionTree = new HeartRateDecisionTree();
  }

  protected registerSubscriptions(): void {
    // Subscribe to heart rate sensor samples
    this.registerSubscription<HeartRateSample>(
      EventKind.HEART_RATE_SAMPLE,
      this.handleHeartRateSample.bind(this)
    );
  }

  /**
   * Handle incoming heart rate samples
   */
  private async handleHeartRateSample(sample: HeartRateSample): Promise<void> {
    if (!this.isRunning()) {
      return;
    }

    this.logger.debug('Received heart rate sample', { bpm: sample.bpm, timestamp: sample.timestamp });

    // Classify using decision tree
    const classification = this.decisionTree.classify(sample);

    // Create health status
    const status: HealthStatus = {
      agentId: this.id,
      timestamp: Date.now(),
      classification,
      details: {
        bpm: sample.bpm,
        variability: sample.variability,
        context: sample.context
      }
    };

    // Publish status event
    this.publish(EventKind.HEART_RATE_STATUS, status);

    // If anomaly detected, publish anomaly event
    if (classification !== HeartRateClassification.NORMAL) {
      this.anomalyCount++;
      this.logger.warn(`Heart rate anomaly detected: ${classification}`, {
        bpm: sample.bpm,
        classification
      });

      this.publish(EventKind.HEART_RATE_ANOMALY, status);
    } else {
      this.logger.info('Heart rate normal', { bpm: sample.bpm });
    }
  }

  /**
   * Get current anomaly count (for coordinator)
   */
  getAnomalyCount(): number {
    return this.anomalyCount;
  }

  /**
   * Reset anomaly count (for testing/reset scenarios)
   */
  resetAnomalyCount(): void {
    this.anomalyCount = 0;
  }
}

