import { NextRequest } from 'next/server';
import { requireAuthSession } from '@/server/modules/auth';
import {
  paymentsService,
  razorpayCheckoutInputSchema,
} from '@/server/modules/payments';
import { checkRateLimit, successResponse, validateBody } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';

export const dynamic = 'force-dynamic';

export const POST = withErrorHandler(async (request: NextRequest) => {
  const session = requireAuthSession();
  await checkRateLimit(request, {
    keyPrefix: 'razorpay-create-order',
    limit: 15,
    windowMs: 60_000,
  });

  const input = await validateBody(razorpayCheckoutInputSchema, request);
  const razorpayOrder = await paymentsService.createRazorpayOrder(
    session.userId,
    input
  );
  return successResponse(razorpayOrder, undefined, 201);
});
