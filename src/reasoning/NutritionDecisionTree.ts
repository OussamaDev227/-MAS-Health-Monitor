/**
 * Decision tree for nutrition pattern classification
 */

import { DecisionTree, RuleDecisionTree, DecisionNode } from './DecisionTree';
import { NutritionLog } from '../models/DomainModels';
import { NutritionClassification } from '../models/EventTypes';
import { NutritionThresholds } from '../config/Thresholds';

/**
 * Decision tree for classifying nutrition patterns
 */
export class NutritionDecisionTree implements DecisionTree<NutritionLog, NutritionClassification> {
  private readonly tree: RuleDecisionTree<NutritionLog, NutritionClassification>;

  constructor() {
    this.tree = new RuleDecisionTree<NutritionLog, NutritionClassification>(
      this.buildTree(),
      NutritionClassification.FAIR
    );
  }

  classify(input: NutritionLog): NutritionClassification {
    return this.tree.classify(input);
  }

  private buildTree(): DecisionNode<NutritionLog, NutritionClassification> {
    return {
      description: 'Root: Nutrition Classification',
      predicate: () => true,
      children: [
        // Critical: Very unhealthy patterns
        {
          description: 'Critical nutrition check',
          predicate: (log) => 
            log.totalCalories < NutritionThresholds.CALORIES_MIN * 0.8 ||
            log.totalCalories > NutritionThresholds.CALORIES_MAX * 1.2 ||
            log.sugarGrams > NutritionThresholds.SUGAR_MAX_GRAMS * 2 ||
            log.lateMealCount > NutritionThresholds.LATE_MEAL_COUNT_MAX * 2,
          label: NutritionClassification.CRITICAL
        },
        // Poor: Multiple unhealthy indicators
        {
          description: 'Poor nutrition check',
          predicate: (log) => {
            const hasLowCalories = log.totalCalories < NutritionThresholds.CALORIES_MIN;
            const hasHighCalories = log.totalCalories > NutritionThresholds.CALORIES_MAX;
            const hasHighSugar = log.sugarGrams > NutritionThresholds.SUGAR_MAX_GRAMS;
            const hasLowProtein = log.proteinGrams < NutritionThresholds.PROTEIN_MIN_GRAMS;
            const hasLowFiber = log.fiberGrams < NutritionThresholds.FIBER_MIN_GRAMS;
            const hasLateMeals = log.lateMealCount > NutritionThresholds.LATE_MEAL_COUNT_MAX;
            
            // Count unhealthy indicators
            const unhealthyCount = [
              hasLowCalories, hasHighCalories, hasHighSugar, 
              hasLowProtein, hasLowFiber, hasLateMeals
            ].filter(Boolean).length;
            
            return unhealthyCount >= 3;
          },
          label: NutritionClassification.POOR
        },
        // Fair: Some unhealthy indicators
        {
          description: 'Fair nutrition check',
          predicate: (log) => {
            const hasLowCalories = log.totalCalories < NutritionThresholds.CALORIES_MIN;
            const hasHighCalories = log.totalCalories > NutritionThresholds.CALORIES_MAX;
            const hasHighSugar = log.sugarGrams > NutritionThresholds.SUGAR_MAX_GRAMS;
            const hasLowProtein = log.proteinGrams < NutritionThresholds.PROTEIN_MIN_GRAMS;
            const hasLowFiber = log.fiberGrams < NutritionThresholds.FIBER_MIN_GRAMS;
            const hasLateMeals = log.lateMealCount > NutritionThresholds.LATE_MEAL_COUNT_MAX;
            
            const unhealthyCount = [
              hasLowCalories, hasHighCalories, hasHighSugar,
              hasLowProtein, hasLowFiber, hasLateMeals
            ].filter(Boolean).length;
            
            return unhealthyCount >= 1 && unhealthyCount < 3;
          },
          label: NutritionClassification.FAIR
        },
        // Good: Mostly healthy with minor issues
        {
          description: 'Good nutrition check',
          predicate: (log) => {
            const caloriesOk = log.totalCalories >= NutritionThresholds.CALORIES_MIN * 0.9 &&
                              log.totalCalories <= NutritionThresholds.CALORIES_MAX * 1.1;
            const sugarOk = log.sugarGrams <= NutritionThresholds.SUGAR_MAX_GRAMS * 1.2;
            const proteinOk = log.proteinGrams >= NutritionThresholds.PROTEIN_MIN_GRAMS * 0.9;
            const fiberOk = log.fiberGrams >= NutritionThresholds.FIBER_MIN_GRAMS * 0.9;
            const lateMealsOk = log.lateMealCount <= NutritionThresholds.LATE_MEAL_COUNT_MAX;
            
            return caloriesOk && sugarOk && proteinOk && fiberOk && lateMealsOk;
          },
          label: NutritionClassification.GOOD
        },
        // Excellent: Optimal nutrition
        {
          description: 'Excellent nutrition',
          predicate: (log) => {
            const caloriesOptimal = log.totalCalories >= NutritionThresholds.CALORIES_MIN &&
                                   log.totalCalories <= NutritionThresholds.CALORIES_MAX;
            const sugarOptimal = log.sugarGrams <= NutritionThresholds.SUGAR_MAX_GRAMS;
            const proteinOptimal = log.proteinGrams >= NutritionThresholds.PROTEIN_MIN_GRAMS;
            const fiberOptimal = log.fiberGrams >= NutritionThresholds.FIBER_MIN_GRAMS;
            const lateMealsOptimal = log.lateMealCount === 0;
            
            return caloriesOptimal && sugarOptimal && proteinOptimal && 
                   fiberOptimal && lateMealsOptimal;
          },
          label: NutritionClassification.EXCELLENT
        },
        // Default to fair
        {
          description: 'Default fair',
          predicate: () => true,
          label: NutritionClassification.FAIR
        }
      ]
    };
  }
}

