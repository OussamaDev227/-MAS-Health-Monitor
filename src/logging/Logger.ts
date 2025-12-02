/**
 * Logging utility with levels and contextual metadata
 */

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3
}

export interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: number;
  agentId?: string;
  eventType?: string;
  metadata?: Record<string, unknown>;
}

/**
 * Logger class with structured logging
 */
export class Logger {
  private readonly minLevel: LogLevel;
  private readonly agentId?: string;

  constructor(minLevel: LogLevel = LogLevel.INFO, agentId?: string) {
    this.minLevel = minLevel;
    this.agentId = agentId;
  }

  debug(message: string, metadata?: Record<string, unknown>): void {
    this.log(LogLevel.DEBUG, message, metadata);
  }

  info(message: string, metadata?: Record<string, unknown>): void {
    this.log(LogLevel.INFO, message, metadata);
  }

  warn(message: string, metadata?: Record<string, unknown>): void {
    this.log(LogLevel.WARN, message, metadata);
  }

  error(message: string, metadata?: Record<string, unknown>): void {
    this.log(LogLevel.ERROR, message, metadata);
  }

  private log(level: LogLevel, message: string, metadata?: Record<string, unknown>): void {
    if (level < this.minLevel) {
      return;
    }

    const entry: LogEntry = {
      level,
      message,
      timestamp: Date.now(),
      agentId: this.agentId,
      metadata
    };

    const levelName = LogLevel[level];
    const prefix = this.agentId ? `[${this.agentId}]` : '[SYSTEM]';
    const metaStr = metadata ? ` ${JSON.stringify(metadata)}` : '';

    switch (level) {
      case LogLevel.DEBUG:
        console.debug(`${prefix} [DEBUG] ${message}${metaStr}`);
        break;
      case LogLevel.INFO:
        console.log(`${prefix} [INFO] ${message}${metaStr}`);
        break;
      case LogLevel.WARN:
        console.warn(`${prefix} [WARN] ${message}${metaStr}`);
        break;
      case LogLevel.ERROR:
        console.error(`${prefix} [ERROR] ${message}${metaStr}`);
        break;
    }
  }

  /**
   * Create a child logger with a specific agent ID
   */
  child(agentId: string): Logger {
    return new Logger(this.minLevel, agentId);
  }
}

