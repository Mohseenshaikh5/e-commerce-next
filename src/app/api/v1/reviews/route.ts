import { NextRequest } from 'next/server';
import {
  createReviewSchema,
  reviewQuerySchema,
  reviewsService,
} from '@/server/modules/reviews';
import { requireAuthSession } from '@/server/modules/auth';
import { checkRateLimit, successResponse, validateBody, validateQuery } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';

export const dynamic = 'force-dynamic';

export const GET = withErrorHandler(async (request: NextRequest) => {
  const { searchParams } = new URL(request.url);
  const query = validateQuery(reviewQuerySchema, searchParams);
  const reviews = await reviewsService.listReviews(query);
  return successResponse(reviews);
});

export const POST = withErrorHandler(async (request: NextRequest) => {
  requireAuthSession();
  checkRateLimit(request, { keyPrefix: 'review-submit', limit: 10, windowMs: 60_000 });
  const input = await validateBody(createReviewSchema, request);
  const created = await reviewsService.submitReview(input);
  return successResponse(created, undefined, 201);
});
