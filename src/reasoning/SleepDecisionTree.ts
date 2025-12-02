/**
 * Decision tree for sleep pattern classification
 */

import { DecisionTree, RuleDecisionTree, DecisionNode } from './DecisionTree';
import { SleepSummary } from '../models/DomainModels';
import { SleepClassification } from '../models/EventTypes';
import { SleepThresholds } from '../config/Thresholds';

/**
 * Decision tree for classifying sleep patterns
 */
export class SleepDecisionTree implements DecisionTree<SleepSummary, SleepClassification> {
  private readonly tree: RuleDecisionTree<SleepSummary, SleepClassification>;

  constructor() {
    this.tree = new RuleDecisionTree<SleepSummary, SleepClassification>(
      this.buildTree(),
      SleepClassification.FAIR
    );
  }

  classify(input: SleepSummary): SleepClassification {
    return this.tree.classify(input);
  }

  private buildTree(): DecisionNode<SleepSummary, SleepClassification> {
    return {
      description: 'Root: Sleep Classification',
      predicate: () => true,
      children: [
        // Critical: Very poor sleep
        {
          description: 'Critical sleep check',
          predicate: (summary) => 
            summary.totalHours < SleepThresholds.POOR_HOURS ||
            summary.interruptions > SleepThresholds.INTERRUPTIONS_MAX * 2,
          label: SleepClassification.CRITICAL
        },
        // Poor: Insufficient sleep or poor quality
        {
          description: 'Poor sleep check',
          predicate: (summary) => {
            const deepSleepPercent = summary.deepSleepHours / summary.totalHours;
            const remSleepPercent = summary.remSleepHours / summary.totalHours;
            return summary.totalHours < SleepThresholds.FAIR_HOURS ||
                   deepSleepPercent < SleepThresholds.DEEP_SLEEP_PERCENT_MIN ||
                   remSleepPercent < SleepThresholds.REM_SLEEP_PERCENT_MIN ||
                   summary.interruptions > SleepThresholds.INTERRUPTIONS_MAX;
          },
          label: SleepClassification.POOR
        },
        // Fair: Acceptable but not ideal
        {
          description: 'Fair sleep check',
          predicate: (summary) => {
            const deepSleepPercent = summary.deepSleepHours / summary.totalHours;
            const remSleepPercent = summary.remSleepHours / summary.totalHours;
            return summary.totalHours < SleepThresholds.GOOD_HOURS ||
                   deepSleepPercent < SleepThresholds.DEEP_SLEEP_PERCENT_MIN * 1.2 ||
                   remSleepPercent < SleepThresholds.REM_SLEEP_PERCENT_MIN * 1.2;
          },
          label: SleepClassification.FAIR
        },
        // Good: Healthy sleep
        {
          description: 'Good sleep check',
          predicate: (summary) => {
            const deepSleepPercent = summary.deepSleepHours / summary.totalHours;
            const remSleepPercent = summary.remSleepHours / summary.totalHours;
            return summary.totalHours >= SleepThresholds.GOOD_HOURS &&
                   summary.totalHours < SleepThresholds.EXCELLENT_HOURS &&
                   deepSleepPercent >= SleepThresholds.DEEP_SLEEP_PERCENT_MIN &&
                   remSleepPercent >= SleepThresholds.REM_SLEEP_PERCENT_MIN &&
                   summary.interruptions <= SleepThresholds.INTERRUPTIONS_MAX;
          },
          label: SleepClassification.GOOD
        },
        // Excellent: Optimal sleep
        {
          description: 'Excellent sleep',
          predicate: (summary) => {
            const deepSleepPercent = summary.deepSleepHours / summary.totalHours;
            const remSleepPercent = summary.remSleepHours / summary.totalHours;
            return summary.totalHours >= SleepThresholds.EXCELLENT_HOURS &&
                   deepSleepPercent >= SleepThresholds.DEEP_SLEEP_PERCENT_MIN &&
                   remSleepPercent >= SleepThresholds.REM_SLEEP_PERCENT_MIN &&
                   summary.interruptions <= SleepThresholds.INTERRUPTIONS_MAX;
          },
          label: SleepClassification.EXCELLENT
        },
        // Default to fair
        {
          description: 'Default fair',
          predicate: () => true,
          label: SleepClassification.FAIR
        }
      ]
    };
  }
}

