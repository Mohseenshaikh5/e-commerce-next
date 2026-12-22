import 'server-only';
import type { NextRequest } from 'next/server';
import { ValidationError } from '../../lib';
import { analyticsFilterQuerySchema, type AnalyticsFilterQuery } from './analytics.schema';

export function parseAnalyticsQueryParams(request: NextRequest): AnalyticsFilterQuery {
  const { searchParams } = new URL(request.url);
  const raw = {
    preset: searchParams.get('preset') ?? undefined,
    startDate: searchParams.get('startDate') ?? undefined,
    endDate: searchParams.get('endDate') ?? undefined,
    page: searchParams.get('page') ?? undefined,
    limit: searchParams.get('limit') ?? undefined,
  };

  const parsed = analyticsFilterQuerySchema.safeParse(raw);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message || 'Invalid analytics query parameters.'
    );
  }
  return parsed.data;
}
