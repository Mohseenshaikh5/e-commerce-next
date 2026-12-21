import { NextRequest } from 'next/server';
import { healthService } from '@/server/modules/health';
import { successResponse } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';

export const dynamic = 'force-dynamic';

export const GET = withErrorHandler(async (_request: NextRequest) => {
  const health = await healthService.checkHealth();
  const isDegraded = health.status === 'degraded';
  return successResponse(health, undefined, isDegraded ? 503 : 200);
});
