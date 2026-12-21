import { NextRequest } from 'next/server';
import { bannersService, updateBannerSchema } from '@/server/modules/banners';
import { requireAdminSession } from '@/server/modules/auth';
import { successResponse, validateBody } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';

export const dynamic = 'force-dynamic';

export const PATCH = withErrorHandler(
  async (request: NextRequest, context: { params: { id: string } }) => {
    requireAdminSession();
    const input = await validateBody(updateBannerSchema, request);
    const updated = await bannersService.updateBanner(context.params.id, input);
    return successResponse(updated);
  }
);

export const DELETE = withErrorHandler(
  async (_request: NextRequest, context: { params: { id: string } }) => {
    requireAdminSession();
    const result = await bannersService.deleteBanner(context.params.id);
    return successResponse(result);
  }
);
