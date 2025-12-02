/**
 * Scenario runner for simulating health monitoring events
 */

import { InMemoryEventBus } from '../messaging/InMemoryEventBus';
import { MessageBus } from '../messaging/MessageBus';
import { Logger, LogLevel } from '../logging/Logger';
import { HeartRateAgent } from '../agents/heart-rate/HeartRateAgent';
import { SleepAgent } from '../agents/sleep/SleepAgent';
import { NutritionAgent } from '../agents/nutrition/NutritionAgent';
import { CoordinatorAgent } from '../agents/coordinator/CoordinatorAgent';
import { DoctorAgent } from '../agents/doctor/DoctorAgent';
import { EventKind } from '../models/EventTypes';
import { generateHeartRateSamples, generateSleepSummaries, generateNutritionLogs } from './MockDataGenerators';

/**
 * Scenario runner that orchestrates the multi-agent system
 */
export class ScenarioRunner {
  private messageBus: MessageBus;
  private logger: Logger;
  private agents: {
    heartRate: HeartRateAgent;
    sleep: SleepAgent;
    nutrition: NutritionAgent;
    coordinator: CoordinatorAgent;
    doctor: DoctorAgent;
  };

  constructor(messageBus?: MessageBus) {
    this.messageBus = messageBus || new InMemoryEventBus();
    this.logger = new Logger(LogLevel.INFO);
    
    // Create agents
    const agentLogger = this.logger.child('AGENT');
    this.agents = {
      heartRate: new HeartRateAgent('HeartRateAgent', this.messageBus, agentLogger.child('HeartRate')),
      sleep: new SleepAgent('SleepAgent', this.messageBus, agentLogger.child('Sleep')),
      nutrition: new NutritionAgent('NutritionAgent', this.messageBus, agentLogger.child('Nutrition')),
      coordinator: new CoordinatorAgent('CoordinatorAgent', this.messageBus, agentLogger.child('Coordinator')),
      doctor: new DoctorAgent('DoctorAgent', this.messageBus, agentLogger.child('Doctor'))
    };
  }

  /**
   * Run a health risk scenario
   */
  async runHealthRiskScenario(): Promise<void> {
    this.logger.info('='.repeat(80));
    this.logger.info('Starting Health Risk Detection Scenario');
    this.logger.info('='.repeat(80));

    // Start all agents
    await this.agents.heartRate.start();
    await this.agents.sleep.start();
    await this.agents.nutrition.start();
    await this.agents.coordinator.start();
    await this.agents.doctor.start();

    this.logger.info('All agents started');
    this.logger.info('');

    // Wait a bit for agents to initialize
    await this.sleep(1000);

    // Phase 1: Normal baseline (2 days)
    this.logger.info('Phase 1: Baseline - Normal health patterns');
    this.logger.info('-'.repeat(80));
    
    const normalHeartRate = generateHeartRateSamples(10, 'normal');
    const normalSleep = generateSleepSummaries(2, 'normal');
    const normalNutrition = generateNutritionLogs(2, 'normal');

    await this.publishHeartRateSamples(normalHeartRate);
    await this.publishSleepSummaries(normalSleep);
    await this.publishNutritionLogs(normalNutrition);

    await this.sleep(2000);

    // Phase 2: Early warning signs (2 days)
    this.logger.info('');
    this.logger.info('Phase 2: Early Warning - Elevated heart rate, declining sleep');
    this.logger.info('-'.repeat(80));

    const elevatedHeartRate = generateHeartRateSamples(10, 'elevated');
    const poorSleep = generateSleepSummaries(2, 'poor');
    const poorNutrition = generateNutritionLogs(2, 'poor');

    await this.publishHeartRateSamples(elevatedHeartRate);
    await this.publishSleepSummaries(poorSleep);
    await this.publishNutritionLogs(poorNutrition);

    await this.sleep(2000);

    // Phase 3: Critical risk (2 days)
    this.logger.info('');
    this.logger.info('Phase 3: Critical Risk - Tachycardia, critical sleep deprivation, poor nutrition');
    this.logger.info('-'.repeat(80));

    const tachycardia = generateHeartRateSamples(15, 'tachycardia');
    const criticalSleep = generateSleepSummaries(2, 'critical');
    const criticalNutrition = generateNutritionLogs(2, 'critical');

    await this.publishHeartRateSamples(tachycardia);
    await this.publishSleepSummaries(criticalSleep);
    await this.publishNutritionLogs(criticalNutrition);

    // Wait for all events to process
    await this.sleep(3000);

    // Phase 4: Summary
    this.logger.info('');
    this.logger.info('Phase 4: Scenario Complete');
    this.logger.info('-'.repeat(80));

    // Get final alert history from doctor
    const alerts = this.agents.doctor.getAlertHistory();
    this.logger.info(`Total alerts generated: ${alerts.length}`);
    
    if (alerts.length > 0) {
      this.logger.info('');
      this.logger.info('Alert Summary:');
      alerts.forEach((alert, index) => {
        this.logger.info(`  ${index + 1}. [${alert.alertType}] ${alert.message}`);
        this.logger.info(`     Risk Level: ${alert.riskLevel}`);
        this.logger.info(`     Action: ${alert.recommendedAction}`);
        this.logger.info('');
      });
    }

    // Stop all agents
    await this.agents.doctor.stop();
    await this.agents.coordinator.stop();
    await this.agents.nutrition.stop();
    await this.agents.sleep.stop();
    await this.agents.heartRate.stop();

    this.logger.info('All agents stopped');
    this.logger.info('='.repeat(80));
  }

  /**
   * Publish heart rate samples with delays
   */
  private async publishHeartRateSamples(samples: Array<{ timestamp: number; bpm: number; variability?: number; context?: string }>): Promise<void> {
    for (const sample of samples) {
      this.messageBus.publish(EventKind.HEART_RATE_SAMPLE, sample);
      await this.sleep(200); // 200ms between samples
    }
  }

  /**
   * Publish sleep summaries with delays
   */
  private async publishSleepSummaries(summaries: Array<{ timestamp: number; date: string; totalHours: number; deepSleepHours: number; remSleepHours: number; lightSleepHours: number; interruptions: number; sleepQuality?: number }>): Promise<void> {
    for (const summary of summaries) {
      this.messageBus.publish(EventKind.SLEEP_SUMMARY, summary);
      await this.sleep(500); // 500ms between summaries
    }
  }

  /**
   * Publish nutrition logs with delays
   */
  private async publishNutritionLogs(logs: Array<{ timestamp: number; date: string; totalCalories: number; proteinGrams: number; carbsGrams: number; fatGrams: number; sugarGrams: number; fiberGrams: number; mealCount: number; lateMealCount: number }>): Promise<void> {
    for (const log of logs) {
      this.messageBus.publish(EventKind.NUTRITION_LOG, log);
      await this.sleep(500); // 500ms between logs
    }
  }

  /**
   * Sleep utility
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

