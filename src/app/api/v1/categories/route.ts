import { NextRequest } from 'next/server';
import { catalogService } from '@/server/modules/catalog';
import { successResponse } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';

export const dynamic = 'force-dynamic';

export const GET = withErrorHandler(async (_request: NextRequest) => {
  const categories = await catalogService.listCategories();
  return successResponse(categories);
});
