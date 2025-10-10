import winston from 'winston';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Get log level from environment
const LOG_LEVEL = process.env.LOG_LEVEL || 'info';
const DEBUG = process.env.DEBUG === 'true';

// Create logger instance
export const logger = winston.createLogger({
  level: DEBUG ? 'debug' : LOG_LEVEL,
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.metadata(),
    winston.format.json()
  ),
  defaultMeta: {
    service: 'daydream-mcp',
    version: '0.2.1'
  },
  transports: [
    // Error log file
    new winston.transports.File({
      filename: path.join(__dirname, '../../logs/error.log'),
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5
    }),
    // Combined log file
    new winston.transports.File({
      filename: path.join(__dirname, '../../logs/combined.log'),
      maxsize: 5242880, // 5MB
      maxFiles: 5
    })
  ]
});

// Console transport for development
// IMPORTANT: Always write to stderr (not stdout) to avoid polluting stdio-based MCP communication
if (process.env.NODE_ENV !== 'production' || DEBUG) {
  logger.add(new winston.transports.Console({
    stderrLevels: ['error', 'warn', 'info', 'debug'],  // Write ALL levels to stderr
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.printf(({ timestamp, level, message, ...meta }) => {
        let msg = `${timestamp} [${level}] ${message}`;
        
        // Add metadata if present
        const metaStr = Object.keys(meta).length > 0 && meta.metadata
          ? JSON.stringify(meta.metadata, null, 2)
          : '';
        
        if (metaStr) {
          msg += `\n${metaStr}`;
        }
        
        return msg;
      })
    )
  }));
}

// Request ID generator
let requestCounter = 0;
export function generateRequestId(): string {
  requestCounter++;
  return `req_${Date.now()}_${requestCounter}`;
}

// Helper functions for structured logging
export const log = {
  // API Request logging
  apiRequest(requestId: string, method: string, path: string, details?: any) {
    logger.info('API Request', {
      requestId,
      method,
      path,
      ...details
    });
  },

  // API Response logging
  apiResponse(requestId: string, status: number, duration: number, details?: any) {
    logger.info('API Response', {
      requestId,
      status,
      duration: `${duration}ms`,
      ...details
    });
  },

  // API Error logging
  apiError(requestId: string, status: number, error: string, details?: any) {
    logger.error('API Error', {
      requestId,
      status,
      error,
      ...details
    });
  },

  // Tool execution logging
  toolStart(toolName: string, requestId: string, args?: any) {
    logger.info('Tool Started', {
      tool: toolName,
      requestId,
      args: DEBUG ? args : undefined
    });
  },

  toolComplete(toolName: string, requestId: string, duration?: number) {
    logger.info('Tool Completed', {
      tool: toolName,
      requestId,
      duration: duration ? `${duration}ms` : undefined
    });
  },

  toolError(toolName: string, requestId: string, error: any) {
    logger.error('Tool Failed', {
      tool: toolName,
      requestId,
      error: error.message,
      stack: DEBUG ? error.stack : undefined
    });
  },

  // Debug logging
  debug(message: string, data?: any) {
    if (DEBUG) {
      logger.debug(message, data);
    }
  },

  // Info logging
  info(message: string, data?: any) {
    logger.info(message, data);
  },

  // Warning logging
  warn(message: string, data?: any) {
    logger.warn(message, data);
  },

  // Error logging
  error(message: string, error?: any) {
    logger.error(message, {
      error: error?.message || error,
      stack: error?.stack
    });
  }
};

// Create logs directory if it doesn't exist
import fs from 'fs';
const logsDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Log startup
logger.info('Logger initialized', {
  level: logger.level,
  debug: DEBUG,
  node_env: process.env.NODE_ENV
});

