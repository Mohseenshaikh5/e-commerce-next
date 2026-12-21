import { NextRequest } from 'next/server';
import { revalidatePath } from 'next/cache';
import { moderateReviewSchema, reviewsService } from '@/server/modules/reviews';
import { requireAdminSession } from '@/server/modules/auth';
import { successResponse, validateBody } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';

export const dynamic = 'force-dynamic';

export const PATCH = withErrorHandler(
  async (request: NextRequest, context: { params: { id: string } }) => {
    requireAdminSession();
    const body = await validateBody(moderateReviewSchema, request);
    const updated = await reviewsService.moderateReview(
      context.params.id,
      body.status
    );
    revalidatePath('/product/[slug]', 'page');
    return successResponse(updated);
  }
);
