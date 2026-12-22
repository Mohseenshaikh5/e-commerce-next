import { NextRequest } from 'next/server';
import {
  analyticsService,
  attachAnalyticsCookies,
  resolveRequestAnalyticsIds,
  trackPageViewSchema,
} from '@/server/modules/analytics';
import { checkRateLimit, successResponse, validateBody } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';

export const dynamic = 'force-dynamic';

export const POST = withErrorHandler(async (request: NextRequest) => {
  await checkRateLimit(request, {
    keyPrefix: 'analytics-track',
    limit: 60,
    windowMs: 60_000,
  });

  const input = await validateBody(trackPageViewSchema, request);
  const { visitorId, sessionId } = resolveRequestAnalyticsIds(request);

  const result = await analyticsService.trackPageView(input, {
    visitorId,
    sessionId,
    userAgent: request.headers.get('user-agent'),
    siteHost: request.headers.get('host'),
    globalPrivacyControl: request.headers.get('sec-gpc'),
    optOutHeader: request.headers.get('x-analytics-optout'),
  });

  const response = successResponse({
    tracked: result.tracked,
    reason: result.reason,
    deduplicated: Boolean(result.deduplicated),
  });

  if (result.tracked) {
    attachAnalyticsCookies(response, result.visitorId, result.sessionId);
  }

  return response;
});
