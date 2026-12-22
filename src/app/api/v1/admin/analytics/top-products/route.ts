import { NextRequest } from 'next/server';
import { requireAdminSession } from '@/server/modules/auth';
import { analyticsService } from '@/server/modules/analytics';
import { parseAnalyticsQueryParams } from '@/server/modules/analytics/analytics.route';
import { successResponse } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';

export const dynamic = 'force-dynamic';

export const GET = withErrorHandler(async (request: NextRequest) => {
  requireAdminSession();
  const query = parseAnalyticsQueryParams(request);
  const products = await analyticsService.getTopProducts(query);
  return successResponse(products);
});
