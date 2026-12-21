import 'server-only';
import { NextResponse } from 'next/server';

export interface ApiResponseSuccess<T> {
  success: true;
  data: T;
  meta?: Record<string, unknown>;
}

export interface ApiResponseError {
  success: false;
  error: {
    message: string;
    code: string;
    details?: unknown;
  };
}

export type ApiResponse<T> = ApiResponseSuccess<T> | ApiResponseError;

export function successResponse<T>(
  data: T,
  meta?: Record<string, unknown>,
  status = 200,
  headers?: HeadersInit
): NextResponse<ApiResponseSuccess<T>> {
  return NextResponse.json(
    {
      success: true,
      data,
      ...(meta ? { meta } : {}),
    },
    { status, headers }
  );
}

export function errorResponse(
  message: string,
  code = 'INTERNAL_SERVER_ERROR',
  details?: unknown,
  status = 500,
  headers?: HeadersInit
): NextResponse<ApiResponseError> {
  return NextResponse.json(
    {
      success: false,
      error: {
        message,
        code,
        ...(details ? { details } : {}),
      },
    },
    { status, headers }
  );
}
