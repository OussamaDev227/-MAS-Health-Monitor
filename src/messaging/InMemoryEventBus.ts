/**
 * In-memory pub/sub event bus implementation
 * Uses async dispatch via setImmediate for non-blocking event handling
 */

import { MessageBus, Subscription } from './MessageBus';

type Handler<T> = (payload: T) => void | Promise<void>;

/**
 * In-memory event bus implementation
 */
export class InMemoryEventBus implements MessageBus {
  private handlers: Map<string, Set<Handler<unknown>>> = new Map();

  publish<T>(eventKind: string, payload: T): void {
    const handlers = this.handlers.get(eventKind);
    if (!handlers || handlers.size === 0) {
      return;
    }

    // Dispatch asynchronously to avoid blocking
    setImmediate(() => {
      for (const handler of handlers) {
        try {
          const result = handler(payload);
          // Handle async handlers
          if (result instanceof Promise) {
            result.catch((error) => {
              console.error(`Error in event handler for ${eventKind}:`, error);
            });
          }
        } catch (error) {
          console.error(`Error in event handler for ${eventKind}:`, error);
        }
      }
    });
  }

  subscribe<T>(eventKind: string, handler: Handler<T>): Subscription {
    if (!this.handlers.has(eventKind)) {
      this.handlers.set(eventKind, new Set());
    }

    const handlerSet = this.handlers.get(eventKind)!;
    handlerSet.add(handler as Handler<unknown>);

    return {
      unsubscribe: () => {
        handlerSet.delete(handler as Handler<unknown>);
        if (handlerSet.size === 0) {
          this.handlers.delete(eventKind);
        }
      }
    };
  }

  getSubscriberCount(eventKind: string): number {
    return this.handlers.get(eventKind)?.size ?? 0;
  }

  /**
   * Clear all subscriptions (useful for testing/cleanup)
   */
  clear(): void {
    this.handlers.clear();
  }
}

