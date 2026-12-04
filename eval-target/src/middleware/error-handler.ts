import type { Handler, HttpResponse } from '../http/types';
import { AppError } from '../utils/errors';
import { createLogger } from '../utils/logger';

const logger = createLogger('http');

export function toErrorResponse(error: unknown): HttpResponse {
  if (error instanceof AppError) {
    return { status: error.statusCode, body: { error: error.message } };
  }

  logger.error('unhandled error', {
    reason: error instanceof Error ? error.message : String(error),
  });
  return {
    status: 500,
    body: {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    },
  };
}

export function withErrorHandling(handler: Handler): Handler {
  return async (request) => {
    try {
      return await handler(request);
    } catch (error) {
      return toErrorResponse(error);
    }
  };
}
