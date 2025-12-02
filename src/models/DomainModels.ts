/**
 * Domain models for health monitoring data
 */

import { HeartRateClassification, SleepClassification, NutritionClassification, HealthRiskLevel, DoctorAlertType } from './EventTypes';

/**
 * Heart rate sensor reading
 */
export interface HeartRateSample {
  timestamp: number;
  bpm: number; // beats per minute
  variability?: number; // heart rate variability (ms)
  context?: 'resting' | 'active' | 'sleep';
}

/**
 * Sleep pattern summary
 */
export interface SleepSummary {
  timestamp: number;
  date: string; // YYYY-MM-DD
  totalHours: number;
  deepSleepHours: number;
  remSleepHours: number;
  lightSleepHours: number;
  interruptions: number;
  sleepQuality?: number; // 0-100 score
}

/**
 * Nutrition/meal log entry
 */
export interface NutritionLog {
  timestamp: number;
  date: string; // YYYY-MM-DD
  totalCalories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  sugarGrams: number;
  fiberGrams: number;
  mealCount: number;
  lateMealCount: number; // meals after 8 PM
}

/**
 * Health status from an individual agent
 */
export interface HealthStatus {
  agentId: string;
  timestamp: number;
  classification: HeartRateClassification | SleepClassification | NutritionClassification;
  confidence?: number; // 0-1
  details?: Record<string, unknown>;
}

/**
 * Health risk assessment from coordinator
 */
export interface HealthRiskAssessment {
  riskLevel: HealthRiskLevel;
  timestamp: number;
  contributingFactors: string[];
  recommendations?: string[];
  urgency: 'low' | 'medium' | 'high' | 'critical';
}

/**
 * Doctor alert
 */
export interface HealthAlert {
  alertType: DoctorAlertType;
  timestamp: number;
  patientId?: string;
  message: string;
  riskLevel: HealthRiskLevel;
  sourceAgents: string[];
  recommendedAction: string;
}

