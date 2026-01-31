import type { Logger } from 'pino'

export interface ErrorContext {
  stack?: string
  state?: unknown
  inputs?: unknown
  cause?: ErrorContext
}

export function enrichError(error: Error, context?: object): ErrorContext {
  const enriched: ErrorContext = {
    stack: error.stack,
    ...context,
  }

  // Handle nested errors (error.cause)
  if (error.cause && error.cause instanceof Error) {
    enriched.cause = enrichError(error.cause)
  }

  return enriched
}

export function logError(
  logger: Logger,
  message: string,
  error: Error,
  context?: object
): void {
  const enrichedError = enrichError(error, context)
  logger.error({ error: enrichedError, ...context }, message)
}
