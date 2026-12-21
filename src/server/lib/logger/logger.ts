import 'server-only';
import { serverEnv } from '../../config/env';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogPayload {
  level: LogLevel;
  message: string;
  timestamp: string;
  context?: Record<string, unknown>;
  error?: unknown;
}

class ServerLogger {
  private formatLog(
    level: LogLevel,
    message: string,
    context?: Record<string, unknown>,
    error?: unknown
  ): LogPayload {
    return {
      level,
      message,
      timestamp: new Date().toISOString(),
      ...(context ? { context } : {}),
      ...(error instanceof Error
        ? { error: { name: error.name, message: error.message, stack: error.stack } }
        : error
        ? { error }
        : {}),
    };
  }

  public debug(message: string, context?: Record<string, unknown>): void {
    if (serverEnv.NODE_ENV === 'development') {
      console.debug(JSON.stringify(this.formatLog('debug', message, context)));
    }
  }

  public info(message: string, context?: Record<string, unknown>): void {
    console.info(JSON.stringify(this.formatLog('info', message, context)));
  }

  public warn(message: string, context?: Record<string, unknown>, error?: unknown): void {
    console.warn(JSON.stringify(this.formatLog('warn', message, context, error)));
  }

  public error(message: string, error?: unknown, context?: Record<string, unknown>): void {
    console.error(JSON.stringify(this.formatLog('error', message, context, error)));
  }
}

export const logger = new ServerLogger();
