/**
 * Message bus interface for agent communication
 */

/**
 * Subscription handle for unsubscribing
 */
export interface Subscription {
  unsubscribe(): void;
}

/**
 * Message bus interface for pub/sub communication
 */
export interface MessageBus {
  /**
   * Publish an event to all subscribers
   * @param eventKind - The event type identifier
   * @param payload - The message payload
   */
  publish<T>(eventKind: string, payload: T): void;

  /**
   * Subscribe to an event type
   * @param eventKind - The event type to subscribe to
   * @param handler - Handler function to call when event is published
   * @returns Subscription handle for unsubscribing
   */
  subscribe<T>(eventKind: string, handler: (payload: T) => void | Promise<void>): Subscription;

  /**
   * Get count of subscribers for an event type (for debugging)
   */
  getSubscriberCount(eventKind: string): number;
}

