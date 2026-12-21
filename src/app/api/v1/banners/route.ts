import { NextRequest } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { bannersService, createBannerSchema } from '@/server/modules/banners';
import { requireAdminSession } from '@/server/modules/auth';
import { successResponse, validateBody } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';

export const dynamic = 'force-dynamic';

export const GET = withErrorHandler(async (request: NextRequest) => {
  const { searchParams } = new URL(request.url);
  const includeAll = searchParams.get('all') === 'true';

  if (includeAll) {
    requireAdminSession();
    const banners = await bannersService.listAllBanners();
    return successResponse(banners);
  }

  const banners = await bannersService.listActiveBanners();
  return successResponse(banners);
});

export const POST = withErrorHandler(async (request: NextRequest) => {
  requireAdminSession();
  const input = await validateBody(createBannerSchema, request);
  const created = await bannersService.createBanner(input);
  revalidateTag('store-home');
  revalidatePath('/', 'page');
  return successResponse(created, undefined, 201);
});
