/**
 * Nutrition Agent - Tracks meals and caloric intake
 */

import { AbstractAgent } from '../base/Agent';
import { AgentType, EventKind } from '../../models/EventTypes';
import { MessageBus } from '../../messaging/MessageBus';
import { Logger } from '../../logging/Logger';
import { NutritionDecisionTree } from '../../reasoning/NutritionDecisionTree';
import { NutritionLog, HealthStatus } from '../../models/DomainModels';
import { NutritionClassification } from '../../models/EventTypes';

/**
 * Nutrition Agent implementation
 */
export class NutritionAgent extends AbstractAgent {
  private readonly decisionTree: NutritionDecisionTree;
  private anomalyCount: number = 0;

  constructor(id: string, messageBus: MessageBus, logger: Logger) {
    super(id, AgentType.NUTRITION, messageBus, logger);
    this.decisionTree = new NutritionDecisionTree();
  }

  protected registerSubscriptions(): void {
    // Subscribe to nutrition log events
    this.registerSubscription<NutritionLog>(
      EventKind.NUTRITION_LOG,
      this.handleNutritionLog.bind(this)
    );
  }

  /**
   * Handle incoming nutrition logs
   */
  private async handleNutritionLog(log: NutritionLog): Promise<void> {
    if (!this.isRunning()) {
      return;
    }

    this.logger.debug('Received nutrition log', {
      totalCalories: log.totalCalories,
      date: log.date
    });

    // Classify using decision tree
    const classification = this.decisionTree.classify(log);

    // Create health status
    const status: HealthStatus = {
      agentId: this.id,
      timestamp: Date.now(),
      classification,
      details: {
        totalCalories: log.totalCalories,
        proteinGrams: log.proteinGrams,
        carbsGrams: log.carbsGrams,
        fatGrams: log.fatGrams,
        sugarGrams: log.sugarGrams,
        fiberGrams: log.fiberGrams,
        mealCount: log.mealCount,
        lateMealCount: log.lateMealCount
      }
    };

    // Publish status event
    this.publish(EventKind.NUTRITION_STATUS, status);

    // Track anomalies (poor or critical nutrition)
    if (classification === NutritionClassification.POOR || classification === NutritionClassification.CRITICAL) {
      this.anomalyCount++;
      this.logger.warn(`Nutrition issue detected: ${classification}`, {
        totalCalories: log.totalCalories,
        sugarGrams: log.sugarGrams,
        classification
      });
    } else {
      this.logger.info('Nutrition status acceptable', {
        classification,
        totalCalories: log.totalCalories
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

