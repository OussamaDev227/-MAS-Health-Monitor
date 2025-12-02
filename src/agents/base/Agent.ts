/**
 * Base agent interfaces and abstract implementation
 */

import { MessageBus, Subscription } from '../../messaging/MessageBus';
import { Logger } from '../../logging/Logger';
import { AgentType } from '../../models/EventTypes';

/**
 * Core agent interface that all agents must implement
 */
export interface IAgent {
  /**
   * Unique identifier for this agent
   */
  getId(): string;

  /**
   * Agent type classification
   */
  getType(): AgentType;

  /**
   * Start the agent (register subscriptions, initialize state)
   */
  start(): Promise<void>;

  /**
   * Stop the agent (cleanup subscriptions, finalize state)
   */
  stop(): Promise<void>;

  /**
   * Check if agent is currently running
   */
  isRunning(): boolean;
}

/**
 * Abstract base agent providing common functionality
 */
export abstract class AbstractAgent implements IAgent {
  protected readonly id: string;
  protected readonly type: AgentType;
  protected readonly messageBus: MessageBus;
  protected readonly logger: Logger;
  protected running: boolean = false;
  protected subscriptions: Subscription[] = [];

  constructor(id: string, type: AgentType, messageBus: MessageBus, logger: Logger) {
    this.id = id;
    this.type = type;
    this.messageBus = messageBus;
    this.logger = logger;
  }

  getId(): string {
    return this.id;
  }

  getType(): AgentType {
    return this.type;
  }

  isRunning(): boolean {
    return this.running;
  }

  /**
   * Template method - subclasses implement initialize() and registerSubscriptions()
   */
  async start(): Promise<void> {
    if (this.running) {
      this.logger.warn(`Agent ${this.id} is already running`);
      return;
    }

    this.logger.info(`Starting agent ${this.id} (${this.type})`);
    this.running = true;
    await this.initialize();
    this.registerSubscriptions();
    this.logger.info(`Agent ${this.id} started successfully`);
  }

  /**
   * Template method - subclasses implement cleanup()
   */
  async stop(): Promise<void> {
    if (!this.running) {
      this.logger.warn(`Agent ${this.id} is not running`);
      return;
    }

    this.logger.info(`Stopping agent ${this.id}`);
    this.running = false;
    
    // Unsubscribe from all registered subscriptions
    for (const subscription of this.subscriptions) {
      subscription.unsubscribe();
    }
    this.subscriptions = [];

    await this.cleanup();
    this.logger.info(`Agent ${this.id} stopped`);
  }

  /**
   * Helper to register a subscription and track it for cleanup
   */
  protected registerSubscription<T>(eventKind: string, handler: (payload: T) => void | Promise<void>): void {
    const subscription = this.messageBus.subscribe<T>(eventKind, handler);
    this.subscriptions.push(subscription);
  }

  /**
   * Helper to publish a message
   */
  protected publish<T>(eventKind: string, payload: T): void {
    this.messageBus.publish<T>(eventKind, payload);
  }

  /**
   * Override in subclasses for initialization logic
   */
  protected async initialize(): Promise<void> {
    // Default: no initialization needed
  }

  /**
   * Override in subclasses to register message subscriptions
   */
  protected abstract registerSubscriptions(): void;

  /**
   * Override in subclasses for cleanup logic
   */
  protected async cleanup(): Promise<void> {
    // Default: no cleanup needed
  }
}

