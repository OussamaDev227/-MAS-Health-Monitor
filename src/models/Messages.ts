/**
 * Typed message payloads for event bus communication
 */

import { EventKind } from './EventTypes';
import { HeartRateSample, SleepSummary, NutritionLog, HealthStatus, HealthRiskAssessment, HealthAlert } from './DomainModels';
import { HeartRateClassification, SleepClassification, NutritionClassification } from './EventTypes';

/**
 * Base message structure
 */
export interface BaseMessage {
  eventKind: EventKind;
  timestamp: number;
  sourceAgentId: string;
}

/**
 * Heart rate sensor sample message
 */
export interface HeartRateSampleMessage extends BaseMessage {
  eventKind: EventKind.HEART_RATE_SAMPLE;
  payload: HeartRateSample;
}

/**
 * Heart rate status message
 */
export interface HeartRateStatusMessage extends BaseMessage {
  eventKind: EventKind.HEART_RATE_STATUS;
  payload: HealthStatus & { classification: HeartRateClassification };
}

/**
 * Heart rate anomaly alert
 */
export interface HeartRateAnomalyMessage extends BaseMessage {
  eventKind: EventKind.HEART_RATE_ANOMALY;
  payload: HealthStatus & { classification: HeartRateClassification };
}

/**
 * Sleep summary message
 */
export interface SleepSummaryMessage extends BaseMessage {
  eventKind: EventKind.SLEEP_SUMMARY;
  payload: SleepSummary;
}

/**
 * Sleep status message
 */
export interface SleepStatusMessage extends BaseMessage {
  eventKind: EventKind.SLEEP_STATUS;
  payload: HealthStatus & { classification: SleepClassification };
}

/**
 * Nutrition log message
 */
export interface NutritionLogMessage extends BaseMessage {
  eventKind: EventKind.NUTRITION_LOG;
  payload: NutritionLog;
}

/**
 * Nutrition status message
 */
export interface NutritionStatusMessage extends BaseMessage {
  eventKind: EventKind.NUTRITION_STATUS;
  payload: HealthStatus & { classification: NutritionClassification };
}

/**
 * Coordinator decision message
 */
export interface CoordinatorDecisionMessage extends BaseMessage {
  eventKind: EventKind.COORDINATOR_DECISION;
  payload: HealthRiskAssessment;
}

/**
 * Health risk event message
 */
export interface HealthRiskMessage extends BaseMessage {
  eventKind: EventKind.HEALTH_RISK;
  payload: HealthRiskAssessment;
}

/**
 * Doctor alert message
 */
export interface DoctorAlertMessage extends BaseMessage {
  eventKind: EventKind.DOCTOR_ALERT;
  payload: HealthAlert;
}

/**
 * Union type of all possible messages
 */
export type Message =
  | HeartRateSampleMessage
  | HeartRateStatusMessage
  | HeartRateAnomalyMessage
  | SleepSummaryMessage
  | SleepStatusMessage
  | NutritionLogMessage
  | NutritionStatusMessage
  | CoordinatorDecisionMessage
  | HealthRiskMessage
  | DoctorAlertMessage;

