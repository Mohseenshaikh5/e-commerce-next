import { NextRequest } from 'next/server';
import { requireOwnerSession } from '@/server/modules/auth';
import {
  analyticsCleanupSchema,
  analyticsService,
} from '@/server/modules/analytics';
import { checkRateLimit, successResponse, validateBody } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';

export const dynamic = 'force-dynamic';

export const POST = withErrorHandler(async (request: NextRequest) => {
  const session = requireOwnerSession();
  await checkRateLimit(request, {
    keyPrefix: 'admin-analytics-cleanup',
    limit: 5,
    windowMs: 60_000,
  });

  const input = await validateBody(analyticsCleanupSchema, request);
  const result = await analyticsService.cleanupExpiredData(
    input.retentionDays,
    session.userId
  );
  return successResponse(result);
});
