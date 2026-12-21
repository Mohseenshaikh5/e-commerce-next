import { NextRequest } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { catalogService, updateProductSchema } from '@/server/modules/catalog';
import {
  getAdminSessionFromCookies,
  requireAdminSession,
} from '@/server/modules/auth';
import { successResponse, validateBody } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';

export const dynamic = 'force-dynamic';

export const GET = withErrorHandler(
  async (_request: NextRequest, context: { params: { slug: string } }) => {
    const isAdmin = Boolean(getAdminSessionFromCookies());
    const product = await catalogService.getProductBySlug(
      context.params.slug,
      isAdmin
    );
    return successResponse(product);
  }
);

export const PATCH = withErrorHandler(
  async (request: NextRequest, context: { params: { slug: string } }) => {
    requireAdminSession();
    const input = await validateBody(updateProductSchema, request);
    const updated = await catalogService.updateProduct(context.params.slug, input);
    revalidateTag('store-home');
    revalidatePath('/', 'page');
    revalidatePath(`/product/${context.params.slug}`, 'page');
    revalidatePath('/shop/[category]', 'page');
    return successResponse(updated);
  }
);

export const DELETE = withErrorHandler(
  async (_request: NextRequest, context: { params: { slug: string } }) => {
    requireAdminSession();
    const deleted = await catalogService.deleteProduct(context.params.slug);
    revalidateTag('store-home');
    revalidatePath('/', 'page');
    revalidatePath(`/product/${context.params.slug}`, 'page');
    revalidatePath('/shop/[category]', 'page');
    return successResponse(deleted);
  }
);
