/**
 * Decision tree for heart rate anomaly detection
 */

import { DecisionTree, RuleDecisionTree, DecisionNode } from './DecisionTree';
import { HeartRateSample } from '../models/DomainModels';
import { HeartRateClassification } from '../models/EventTypes';
import { HeartRateThresholds } from '../config/Thresholds';

/**
 * Decision tree for classifying heart rate samples
 */
export class HeartRateDecisionTree implements DecisionTree<HeartRateSample, HeartRateClassification> {
  private readonly tree: RuleDecisionTree<HeartRateSample, HeartRateClassification>;

  constructor() {
    this.tree = new RuleDecisionTree<HeartRateSample, HeartRateClassification>(
      this.buildTree(),
      HeartRateClassification.NORMAL
    );
  }

  classify(input: HeartRateSample): HeartRateClassification {
    return this.tree.classify(input);
  }

  private buildTree(): DecisionNode<HeartRateSample, HeartRateClassification> {
    return {
      description: 'Root: Heart Rate Classification',
      predicate: () => true,
      children: [
        // Check for bradycardia (too low)
        {
          description: 'Bradycardia check',
          predicate: (sample) => {
            const context = sample.context || 'resting';
            const threshold = context === 'resting' 
              ? HeartRateThresholds.BRADYCARDIA 
              : HeartRateThresholds.ACTIVE_MIN;
            return sample.bpm < threshold;
          },
          children: [
            {
              description: 'Severe bradycardia',
              predicate: (sample) => sample.bpm < 50,
              label: HeartRateClassification.BRADYCARDIA
            },
            {
              description: 'Mild bradycardia',
              predicate: () => true,
              label: HeartRateClassification.ANOMALY
            }
          ]
        },
        // Check for tachycardia (too high)
        {
          description: 'Tachycardia check',
          predicate: (sample) => {
            const context = sample.context || 'resting';
            const threshold = context === 'resting'
              ? HeartRateThresholds.TACHYCARDIA
              : HeartRateThresholds.ACTIVE_MAX;
            return sample.bpm > threshold;
          },
          children: [
            {
              description: 'Severe tachycardia',
              predicate: (sample) => sample.bpm > 150,
              label: HeartRateClassification.TACHYCARDIA
            },
            {
              description: 'Elevated heart rate',
              predicate: () => true,
              label: HeartRateClassification.ELEVATED
            }
          ]
        },
        // Check for irregularity (high variability)
        {
          description: 'Irregularity check',
          predicate: (sample) => {
            if (!sample.variability) return false;
            return sample.variability > HeartRateThresholds.VARIABILITY_NORMAL_MAX ||
                   sample.variability < HeartRateThresholds.VARIABILITY_NORMAL_MIN;
          },
          label: HeartRateClassification.IRREGULAR
        },
        // Normal range
        {
          description: 'Normal heart rate',
          predicate: (sample) => {
            const context = sample.context || 'resting';
            const min = context === 'resting' 
              ? HeartRateThresholds.RESTING_MIN 
              : HeartRateThresholds.ACTIVE_MIN;
            const max = context === 'resting'
              ? HeartRateThresholds.RESTING_MAX
              : HeartRateThresholds.ACTIVE_MAX;
            return sample.bpm >= min && sample.bpm <= max;
          },
          label: HeartRateClassification.NORMAL
        },
        // Catch-all anomaly
        {
          description: 'Unclassified anomaly',
          predicate: () => true,
          label: HeartRateClassification.ANOMALY
        }
      ]
    };
  }
}

