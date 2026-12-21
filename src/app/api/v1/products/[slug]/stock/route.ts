import { NextRequest } from 'next/server';
import { catalogService, updateStockSchema } from '@/server/modules/catalog';
import { requireAdminSession } from '@/server/modules/auth';
import { successResponse, validateBody } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';

export const dynamic = 'force-dynamic';

export const PATCH = withErrorHandler(
  async (request: NextRequest, context: { params: { slug: string } }) => {
    requireAdminSession();
    const body = await validateBody(updateStockSchema, request);
    const updated = await catalogService.updateProductStock(
      context.params.slug,
      body.stockCount
    );
    return successResponse(updated);
  }
);
