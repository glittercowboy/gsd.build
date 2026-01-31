import pino from 'pino'
import { app } from 'electron'
import { createFileTransport } from './transports'

const isDev = !app.isPackaged

// Correlation ID generation
let counter = 0
function generateCorrelationId(): string {
  return `${Date.now()}-${++counter}`
}

// Create logger with appropriate transport
export const logger = pino(
  {
    level: isDev ? 'debug' : 'info',
    base: {
      pid: process.pid,
      app: 'gsd-ide',
      version: app.getVersion(),
    },
    mixin: () => ({
      correlationId: generateCorrelationId(),
    }),
    transport: isDev
      ? {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'HH:MM:ss.l',
            ignore: 'pid,hostname',
          },
        }
      : undefined,
  },
  isDev ? undefined : createFileTransport()
)

// Child logger factory for creating namespaced loggers
export function createChildLogger(name: string): pino.Logger {
  return logger.child({ module: name })
}
