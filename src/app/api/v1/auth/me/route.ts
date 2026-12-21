import { NextRequest } from 'next/server';
import { AuthPortal, authService } from '@/server/modules/auth';
import { successResponse } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';

export const dynamic = 'force-dynamic';

export const GET = withErrorHandler(async (request: NextRequest) => {
  const { searchParams } = new URL(request.url);
  const portalParam = searchParams.get('portal');
  const portal: AuthPortal = portalParam === 'admin' ? 'admin' : 'customer';
  const user = await authService.getCurrentUser(portal);
  return successResponse(user);
});
