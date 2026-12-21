import { NextRequest } from 'next/server';
import { adminService } from '@/server/modules/admin';
import { requireAdminSession } from '@/server/modules/auth';
import { successResponse } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';

export const dynamic = 'force-dynamic';

export const GET = withErrorHandler(async (request: NextRequest) => {
  requireAdminSession();
  const { searchParams } = new URL(request.url);
  const period = searchParams.get('period') || 'All time';
  const analytics = await adminService.getDashboardAnalytics(period);
  return successResponse(analytics);
});
