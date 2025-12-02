/**
 * Event type enumerations for the multi-agent system
 */

export enum AgentType {
  HEART_RATE = 'HEART_RATE',
  SLEEP = 'SLEEP',
  NUTRITION = 'NUTRITION',
  COORDINATOR = 'COORDINATOR',
  DOCTOR = 'DOCTOR',
  SIMULATION = 'SIMULATION'
}

export enum EventKind {
  // Sensor/Input Events
  HEART_RATE_SAMPLE = 'HEART_RATE_SAMPLE',
  SLEEP_SUMMARY = 'SLEEP_SUMMARY',
  NUTRITION_LOG = 'NUTRITION_LOG',
  
  // Agent Status Events
  HEART_RATE_STATUS = 'HEART_RATE_STATUS',
  HEART_RATE_ANOMALY = 'HEART_RATE_ANOMALY',
  SLEEP_STATUS = 'SLEEP_STATUS',
  NUTRITION_STATUS = 'NUTRITION_STATUS',
  
  // Coordinator Events
  COORDINATOR_DECISION = 'COORDINATOR_DECISION',
  HEALTH_RISK = 'HEALTH_RISK',
  
  // Doctor Events
  DOCTOR_ALERT = 'DOCTOR_ALERT'
}

export enum HealthRiskLevel {
  LOW = 'LOW',
  MODERATE = 'MODERATE',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export enum HeartRateClassification {
  NORMAL = 'NORMAL',
  ELEVATED = 'ELEVATED',
  TACHYCARDIA = 'TACHYCARDIA',
  BRADYCARDIA = 'BRADYCARDIA',
  IRREGULAR = 'IRREGULAR',
  ANOMALY = 'ANOMALY'
}

export enum SleepClassification {
  EXCELLENT = 'EXCELLENT',
  GOOD = 'GOOD',
  FAIR = 'FAIR',
  POOR = 'POOR',
  CRITICAL = 'CRITICAL'
}

export enum NutritionClassification {
  EXCELLENT = 'EXCELLENT',
  GOOD = 'GOOD',
  FAIR = 'FAIR',
  POOR = 'POOR',
  CRITICAL = 'CRITICAL'
}

export enum DoctorAlertType {
  INFO = 'INFO',
  WARNING = 'WARNING',
  CONTACT_PATIENT = 'CONTACT_PATIENT',
  ESCALATE_EMERGENCY = 'ESCALATE_EMERGENCY'
}

