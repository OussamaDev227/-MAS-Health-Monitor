/**
 * Flow visualizer for tracking event flow through the system
 */

import { MessageBus, Subscription } from '../messaging/MessageBus';
import { EventKind } from '../models/EventTypes';

/**
 * Event flow step for visualization
 */
export interface FlowStep {
  timestamp: number;
  eventKind: EventKind;
  sourceAgentId: string;
  summary: string;
}

/**
 * Flow visualizer that subscribes to all events and tracks the flow
 */
export class FlowVisualizer {
  private messageBus: MessageBus;
  private flowSteps: FlowStep[] = [];
  private startTime: number = 0;
  private subscriptions: Subscription[] = [];

  constructor(messageBus: MessageBus) {
    this.messageBus = messageBus;
    this.startTime = Date.now();
  }

  /**
   * Start visualizing event flow
   */
  start(): void {
    // Subscribe to all event types
    const eventKinds = Object.values(EventKind);
    
    for (const eventKind of eventKinds) {
      const subscription = this.messageBus.subscribe<unknown>(eventKind, (payload: unknown) => {
        this.handleEvent(eventKind, payload);
      });
      this.subscriptions.push(subscription);
    }
  }

  /**
   * Stop visualizing
   */
  stop(): void {
    for (const subscription of this.subscriptions) {
      subscription.unsubscribe();
    }
    this.subscriptions = [];
  }

  /**
   * Handle an event for visualization
   */
  private handleEvent(eventKind: EventKind, payload: unknown): void {
    const now = Date.now();
    const elapsed = ((now - this.startTime) / 1000).toFixed(2);
    
    // Extract source agent ID from payload if available
    let sourceAgentId = 'UNKNOWN';
    let summary = '';

    if (payload && typeof payload === 'object') {
      const p = payload as Record<string, unknown>;
      
      if ('sourceAgentId' in p) {
        sourceAgentId = String(p.sourceAgentId);
      } else if ('agentId' in p) {
        sourceAgentId = String(p.agentId);
      }

      // Generate summary based on event type
      summary = this.generateSummary(eventKind, p);
    }

    const step: FlowStep = {
      timestamp: now,
      eventKind,
      sourceAgentId,
      summary
    };

    this.flowSteps.push(step);
    this.printStep(step, elapsed);
  }

  /**
   * Generate a human-readable summary for an event
   */
  private generateSummary(eventKind: EventKind, payload: Record<string, unknown>): string {
    switch (eventKind) {
      case EventKind.HEART_RATE_SAMPLE:
        return `Heart Rate: ${payload.bpm} BPM`;
      
      case EventKind.HEART_RATE_STATUS:
        return `Heart Rate Status: ${payload.classification}`;
      
      case EventKind.HEART_RATE_ANOMALY:
        return `⚠️ Heart Rate Anomaly: ${payload.classification}`;
      
      case EventKind.SLEEP_SUMMARY:
        return `Sleep: ${payload.totalHours} hours, ${payload.interruptions} interruptions`;
      
      case EventKind.SLEEP_STATUS:
        return `Sleep Status: ${payload.classification}`;
      
      case EventKind.NUTRITION_LOG:
        return `Nutrition: ${payload.totalCalories} cal, ${payload.sugarGrams}g sugar`;
      
      case EventKind.NUTRITION_STATUS:
        return `Nutrition Status: ${payload.classification}`;
      
      case EventKind.COORDINATOR_DECISION:
        return `Coordinator Decision: Risk=${payload.riskLevel}`;
      
      case EventKind.HEALTH_RISK:
        return `🚨 Health Risk: ${payload.riskLevel} (${payload.urgency} urgency)`;
      
      case EventKind.DOCTOR_ALERT:
        return `👨‍⚕️ Doctor Alert: ${payload.alertType} - ${payload.message}`;
      
      default:
        return JSON.stringify(payload).substring(0, 50);
    }
  }

  /**
   * Print a flow step
   */
  private printStep(step: FlowStep, elapsed: string): void {
    const arrow = '→';
    console.log(`t=${elapsed}s [${step.sourceAgentId}] ${step.summary}`);
  }

  /**
   * Get all flow steps
   */
  getFlowSteps(): FlowStep[] {
    return [...this.flowSteps];
  }

  /**
   * Print a summary of the flow
   */
  printSummary(): void {
    console.log('\n' + '='.repeat(80));
    console.log('Event Flow Summary');
    console.log('='.repeat(80));
    console.log(`Total events: ${this.flowSteps.length}`);
    
    // Group by event kind
    const byKind = new Map<EventKind, number>();
    for (const step of this.flowSteps) {
      byKind.set(step.eventKind, (byKind.get(step.eventKind) || 0) + 1);
    }

    console.log('\nEvents by type:');
    for (const [kind, count] of byKind.entries()) {
      console.log(`  ${kind}: ${count}`);
    }

    console.log('='.repeat(80));
  }
}

