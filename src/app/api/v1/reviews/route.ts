import { NextRequest } from 'next/server';
import {
  createReviewSchema,
  reviewQuerySchema,
  reviewsService,
} from '@/server/modules/reviews';
import { requireAdminSession, requireAuthSession } from '@/server/modules/auth';
import { checkRateLimit, successResponse, validateBody, validateQuery } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';

export const dynamic = 'force-dynamic';

export const GET = withErrorHandler(async (request: NextRequest) => {
  const { searchParams } = new URL(request.url);
  const query = validateQuery(reviewQuerySchema, searchParams);
  const isPublicStorefrontQuery =
    Boolean(query.productId) && (!query.status || query.status === 'approved');

  if (!isPublicStorefrontQuery) {
    requireAdminSession();
  }

  const reviews = await reviewsService.listReviews({
    productId: query.productId,
    status: isPublicStorefrontQuery ? 'approved' : query.status,
  });
  return successResponse(reviews);
});

export const POST = withErrorHandler(async (request: NextRequest) => {
  const session = requireAuthSession();
  await checkRateLimit(request, { keyPrefix: 'review-submit', limit: 10, windowMs: 60_000 });
  const input = await validateBody(createReviewSchema, request);
  const created = await reviewsService.submitReview(input, session.userId);
  return successResponse(created, undefined, 201);
});
