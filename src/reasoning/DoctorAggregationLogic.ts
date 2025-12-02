/**
 * Doctor agent aggregation logic for determining alert severity
 */

import { DecisionTree } from './DecisionTree';
import { HealthRiskLevel, DoctorAlertType } from '../models/EventTypes';
import { HealthRiskAssessment } from '../models/DomainModels';

/**
 * Input for doctor aggregation logic
 */
export interface DoctorInput {
  riskAssessment: HealthRiskAssessment;
  patientHistory?: {
    previousAlerts: number;
    lastAlertTime?: number;
  };
}

/**
 * Output from doctor aggregation logic
 */
export interface DoctorOutput {
  alertType: DoctorAlertType;
  message: string;
  recommendedAction: string;
}

/**
 * Decision tree for doctor to determine alert type and actions
 */
export class DoctorAggregationLogic implements DecisionTree<DoctorInput, DoctorOutput> {
  classify(input: DoctorInput): DoctorOutput {
    const { riskAssessment } = input;
    const riskLevel = riskAssessment.riskLevel;
    const urgency = riskAssessment.urgency;

    // Critical risk -> Emergency escalation
    if (riskLevel === HealthRiskLevel.CRITICAL || urgency === 'critical') {
      return {
        alertType: DoctorAlertType.ESCALATE_EMERGENCY,
        message: `CRITICAL: Patient health risk detected. Factors: ${riskAssessment.contributingFactors.join(', ')}`,
        recommendedAction: 'Immediate medical intervention required. Contact patient and emergency services if necessary.'
      };
    }

    // High risk -> Contact patient
    if (riskLevel === HealthRiskLevel.HIGH || urgency === 'high') {
      return {
        alertType: DoctorAlertType.CONTACT_PATIENT,
        message: `HIGH RISK: Patient health concerns detected. Factors: ${riskAssessment.contributingFactors.join(', ')}`,
        recommendedAction: 'Contact patient within 24 hours. Schedule follow-up appointment. Review medication and lifestyle factors.'
      };
    }

    // Moderate risk -> Warning
    if (riskLevel === HealthRiskLevel.MODERATE || urgency === 'medium') {
      return {
        alertType: DoctorAlertType.WARNING,
        message: `MODERATE RISK: Patient showing concerning patterns. Factors: ${riskAssessment.contributingFactors.join(', ')}`,
        recommendedAction: 'Monitor closely. Consider scheduling routine check-up. Provide lifestyle recommendations.'
      };
    }

    // Low risk -> Info
    return {
      alertType: DoctorAlertType.INFO,
      message: `Patient status: Low risk. Factors: ${riskAssessment.contributingFactors.join(', ')}`,
      recommendedAction: 'Continue routine monitoring. No immediate action required.'
    };
  }
}

