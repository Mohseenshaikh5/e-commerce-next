import { NextRequest } from 'next/server';
import { AuthPortal, authService } from '@/server/modules/auth';
import { successResponse } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';

export const dynamic = 'force-dynamic';

export const POST = withErrorHandler(async (request: NextRequest) => {
  const { searchParams } = new URL(request.url);
  const portalParam = searchParams.get('portal');
  const portal: AuthPortal | undefined =
    portalParam === 'admin'
      ? 'admin'
      : portalParam === 'customer'
        ? 'customer'
        : undefined;

  await authService.logout(portal);
  return successResponse({ loggedOut: true });
});
