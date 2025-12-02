/**
 * Configuration thresholds and parameters for decision trees
 */

/**
 * Heart rate thresholds (BPM)
 */
export const HeartRateThresholds = {
  RESTING_MIN: 60,
  RESTING_MAX: 100,
  ACTIVE_MIN: 80,
  ACTIVE_MAX: 150,
  TACHYCARDIA: 100, // Resting heart rate above this
  BRADYCARDIA: 60,  // Resting heart rate below this
  VARIABILITY_NORMAL_MIN: 20,
  VARIABILITY_NORMAL_MAX: 60
};

/**
 * Sleep quality thresholds
 */
export const SleepThresholds = {
  EXCELLENT_HOURS: 7.5,
  GOOD_HOURS: 6.5,
  FAIR_HOURS: 5.5,
  POOR_HOURS: 4.5,
  DEEP_SLEEP_PERCENT_MIN: 0.15, // 15% of total sleep
  REM_SLEEP_PERCENT_MIN: 0.20,  // 20% of total sleep
  INTERRUPTIONS_MAX: 2
};

/**
 * Nutrition thresholds
 */
export const NutritionThresholds = {
  CALORIES_MIN: 1200,
  CALORIES_MAX: 3000,
  PROTEIN_MIN_GRAMS: 50,
  CARBS_MAX_GRAMS: 300,
  SUGAR_MAX_GRAMS: 50,
  FIBER_MIN_GRAMS: 25,
  LATE_MEAL_THRESHOLD: 20, // 8 PM (20:00)
  LATE_MEAL_COUNT_MAX: 1
};

/**
 * Risk level thresholds for coordinator
 */
export const RiskThresholds = {
  // Number of consecutive anomalies needed to trigger risk levels
  MODERATE_RISK_ANOMALIES: 2,
  HIGH_RISK_ANOMALIES: 3,
  CRITICAL_RISK_ANOMALIES: 4,
  
  // Time window for considering recent anomalies (ms)
  ANOMALY_WINDOW_MS: 24 * 60 * 60 * 1000 // 24 hours
};

