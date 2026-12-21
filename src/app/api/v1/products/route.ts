import { NextRequest } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import {
  catalogService,
  createProductSchema,
  productQuerySchema,
} from '@/server/modules/catalog';
import { requireAdminSession } from '@/server/modules/auth';
import { successResponse, validateBody, validateQuery } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';

export const dynamic = 'force-dynamic';

export const GET = withErrorHandler(async (request: NextRequest) => {
  const { searchParams } = new URL(request.url);
  const query = validateQuery(productQuerySchema, searchParams);
  const includeInactive = query.includeInactive === 'true';

  if (includeInactive) {
    requireAdminSession();
  }

  const data = await catalogService.listProducts({
    category: query.category ? query.category.split(',') : undefined,
    concerns: query.concerns ? query.concerns.split(',') : undefined,
    skinTypes: query.skinTypes ? query.skinTypes.split(',') : undefined,
    minPrice: query.minPrice,
    maxPrice: query.maxPrice,
    rating: query.rating,
    inStockOnly: query.inStockOnly === 'true',
    onOfferOnly: query.onOfferOnly === 'true',
    search: query.search,
    sort: query.sort,
    includeInactive,
    status: query.status,
    page: query.page,
    limit: query.limit,
  });

  return successResponse(data);
});

export const POST = withErrorHandler(async (request: NextRequest) => {
  requireAdminSession();
  const input = await validateBody(createProductSchema, request);
  const created = await catalogService.createProduct(input);
  revalidateTag('store-home');
  revalidatePath('/', 'page');
  revalidatePath('/shop/[category]', 'page');
  return successResponse(created, undefined, 201);
});
