import { NextRequest } from "next/server";

export enum LogLevel {
  DEBUG = "DEBUG",
  INFO = "INFO",
  WARN = "WARN",
  ERROR = "ERROR",
}

export interface LogContext {
  sessionId?: string;
  userId?: string;
  requestId?: string;
  userAgent?: string;
  ip?: string;
  [key: string]: unknown;
}

class Logger {
  private getRequestContext(request?: NextRequest): LogContext {
    if (!request) return {};

    return {
      ip: request.headers.get("x-forwarded-for") || "unknown",
      userAgent: request.headers.get("user-agent") || "unknown",
      requestId:
        request.headers.get("x-request-id") || this.generateRequestId(),
    };
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
  }

  private formatMessage(
    level: LogLevel,
    message: string,
    context?: LogContext
  ): string {
    const timestamp = new Date().toISOString();
    const contextStr =
      context && Object.keys(context).length > 0
        ? ` | ${JSON.stringify(context)}`
        : "";

    return `[${timestamp}] ${level} | ${message}${contextStr}`;
  }

  private log(
    level: LogLevel,
    message: string,
    context?: LogContext,
    request?: NextRequest
  ): void {
    const fullContext = { ...context, ...this.getRequestContext(request) };
    const formattedMessage = this.formatMessage(level, message, fullContext);

    // In development, use console with colors
    if (process.env.NODE_ENV === "development") {
      const colors = {
        [LogLevel.DEBUG]: "\x1b[36m", // Cyan
        [LogLevel.INFO]: "\x1b[32m", // Green
        [LogLevel.WARN]: "\x1b[33m", // Yellow
        [LogLevel.ERROR]: "\x1b[31m", // Red
      };
      const reset = "\x1b[0m";

      console.log(`${colors[level]}${formattedMessage}${reset}`);
    } else {
      // In production, use structured logging
      console.log(
        JSON.stringify({
          timestamp: new Date().toISOString(),
          level,
          message,
          context: fullContext,
        })
      );
    }
  }

  debug(message: string, context?: LogContext, request?: NextRequest): void {
    if (process.env.NODE_ENV === "development") {
      this.log(LogLevel.DEBUG, message, context, request);
    }
  }

  info(message: string, context?: LogContext, request?: NextRequest): void {
    this.log(LogLevel.INFO, message, context, request);
  }

  warn(message: string, context?: LogContext, request?: NextRequest): void {
    this.log(LogLevel.WARN, message, context, request);
  }

  error(
    message: string,
    error?: Error,
    context?: LogContext,
    request?: NextRequest
  ): void {
    const errorContext = {
      ...context,
      error: error
        ? {
            name: error.name,
            message: error.message,
            stack: error.stack,
          }
        : undefined,
    };

    this.log(LogLevel.ERROR, message, errorContext, request);
  }

  // Game-specific logging methods
  gameAction(
    action: string,
    sessionId: string,
    userId: string,
    details?: Record<string, unknown>,
    request?: NextRequest
  ): void {
    this.info(
      `Game Action: ${action}`,
      {
        sessionId,
        userId,
        action,
        details,
      },
      request
    );
  }

  cheatingDecision(
    credits: number,
    willCheat: boolean,
    probability: number,
    request?: NextRequest
  ): void {
    this.info(
      "Cheating Decision",
      {
        credits,
        willCheat,
        probability,
        decision: willCheat ? "CHEAT_ACTIVATED" : "NO_CHEAT",
      },
      request
    );
  }

  sessionUpdate(
    sessionId: string,
    userId: string,
    action: string,
    credits: number,
    request?: NextRequest
  ): void {
    this.info(
      "Session Update",
      {
        sessionId,
        userId,
        action,
        credits,
      },
      request
    );
  }

  userUpdate(
    userId: string,
    action: string,
    credits: number,
    request?: NextRequest
  ): void {
    this.info(
      "User Update",
      {
        userId,
        action,
        credits,
      },
      request
    );
  }
}

export const logger = new Logger();
export default logger;
