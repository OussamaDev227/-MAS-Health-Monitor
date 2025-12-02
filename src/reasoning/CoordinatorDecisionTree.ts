/**
 * Decision tree for coordinator to fuse agent classifications and determine global health risk
 */

import { DecisionTree } from './DecisionTree';
import { HealthRiskLevel } from '../models/EventTypes';
import { HeartRateClassification, SleepClassification, NutritionClassification } from '../models/EventTypes';

/**
 * Input for coordinator decision tree: fused agent statuses
 */
export interface CoordinatorInput {
  heartRateStatus?: HeartRateClassification;
  sleepStatus?: SleepClassification;
  nutritionStatus?: NutritionClassification;
  recentAnomalies: number; // Count of recent anomalies across all agents
  timeWindowMs: number; // Time window for anomaly counting
}

/**
 * Output from coordinator decision tree
 */
export interface CoordinatorOutput {
  riskLevel: HealthRiskLevel;
  contributingFactors: string[];
  urgency: 'low' | 'medium' | 'high' | 'critical';
}

/**
 * Decision tree for coordinator to assess global health risk
 */
export class CoordinatorDecisionTree implements DecisionTree<CoordinatorInput, CoordinatorOutput> {
  classify(input: CoordinatorInput): CoordinatorOutput {
    const factors: string[] = [];
    let riskScore = 0;

    // Analyze heart rate
    if (input.heartRateStatus) {
      switch (input.heartRateStatus) {
        case HeartRateClassification.TACHYCARDIA:
        case HeartRateClassification.BRADYCARDIA:
          riskScore += 3;
          factors.push('Critical heart rate anomaly');
          break;
        case HeartRateClassification.IRREGULAR:
        case HeartRateClassification.ANOMALY:
          riskScore += 2;
          factors.push('Heart rate irregularity detected');
          break;
        case HeartRateClassification.ELEVATED:
          riskScore += 1;
          factors.push('Elevated heart rate');
          break;
      }
    }

    // Analyze sleep
    if (input.sleepStatus) {
      switch (input.sleepStatus) {
        case SleepClassification.CRITICAL:
          riskScore += 3;
          factors.push('Critical sleep deprivation');
          break;
        case SleepClassification.POOR:
          riskScore += 2;
          factors.push('Poor sleep quality');
          break;
        case SleepClassification.FAIR:
          riskScore += 1;
          factors.push('Suboptimal sleep');
          break;
      }
    }

    // Analyze nutrition
    if (input.nutritionStatus) {
      switch (input.nutritionStatus) {
        case NutritionClassification.CRITICAL:
          riskScore += 3;
          factors.push('Critical nutrition issues');
          break;
        case NutritionClassification.POOR:
          riskScore += 2;
          factors.push('Poor nutrition patterns');
          break;
        case NutritionClassification.FAIR:
          riskScore += 1;
          factors.push('Suboptimal nutrition');
          break;
      }
    }

    // Factor in recent anomaly count
    if (input.recentAnomalies >= 4) {
      riskScore += 2;
      factors.push(`Multiple recent anomalies (${input.recentAnomalies})`);
    } else if (input.recentAnomalies >= 2) {
      riskScore += 1;
      factors.push(`Several recent anomalies (${input.recentAnomalies})`);
    }

    // Determine risk level based on score
    let riskLevel: HealthRiskLevel;
    let urgency: 'low' | 'medium' | 'high' | 'critical';

    if (riskScore >= 8) {
      riskLevel = HealthRiskLevel.CRITICAL;
      urgency = 'critical';
    } else if (riskScore >= 5) {
      riskLevel = HealthRiskLevel.HIGH;
      urgency = 'high';
    } else if (riskScore >= 3) {
      riskLevel = HealthRiskLevel.MODERATE;
      urgency = 'medium';
    } else {
      riskLevel = HealthRiskLevel.LOW;
      urgency = 'low';
    }

    // If no factors, set to low risk
    if (factors.length === 0) {
      factors.push('All systems normal');
    }

    return {
      riskLevel,
      contributingFactors: factors,
      urgency
    };
  }
}

