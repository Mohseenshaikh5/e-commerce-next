import 'server-only';
import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { AppError } from '../lib/errors/AppError';
import { errorResponse } from '../lib/http/response';
import { logger } from '../lib/logger/logger';

export function handleRouteError(error: unknown): NextResponse {
  if (error instanceof AppError) {
    if (!error.isOperational) {
      logger.error(`[AppError:Unexpected] ${error.message}`, error);
    } else {
      logger.warn(`[AppError] ${error.message}`, { code: error.code, details: error.details });
    }
    return errorResponse(error.message, error.code, error.details, error.statusCode);
  }

  if (error instanceof ZodError) {
    const details = error.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
      code: e.code,
    }));
    logger.warn('[ZodError] Schema validation failed', { details });
    return errorResponse('Validation failed', 'VALIDATION_ERROR', details, 400);
  }

  // Handle generic / unexpected error
  const errorMessage = error instanceof Error ? error.message : 'Internal Server Error';
  logger.error('[UnhandledError]', error);

  return errorResponse(
    process.env.NODE_ENV === 'production' ? 'Internal server error' : errorMessage,
    'INTERNAL_SERVER_ERROR',
    undefined,
    500
  );
}

export function withErrorHandler<TArgs extends unknown[]>(
  handler: (...args: TArgs) => Promise<NextResponse>
): (...args: TArgs) => Promise<NextResponse> {
  return async (...args: TArgs): Promise<NextResponse> => {
    try {
      return await handler(...args);
    } catch (err: unknown) {
      return handleRouteError(err);
    }
  };
}
