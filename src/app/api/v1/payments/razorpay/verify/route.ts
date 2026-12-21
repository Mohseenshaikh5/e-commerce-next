import { NextRequest } from 'next/server';
import { requireAuthSession } from '@/server/modules/auth';
import {
  paymentsService,
  verifyRazorpayPaymentSchema,
} from '@/server/modules/payments';
import { checkRateLimit, successResponse, validateBody } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';

export const dynamic = 'force-dynamic';

export const POST = withErrorHandler(async (request: NextRequest) => {
  const session = requireAuthSession();
  await checkRateLimit(request, {
    keyPrefix: 'razorpay-verify-payment',
    limit: 20,
    windowMs: 60_000,
  });

  const input = await validateBody(verifyRazorpayPaymentSchema, request);
  const result = await paymentsService.verifyAndCreateOrder(session.userId, input);
  return successResponse(result, undefined, result.pendingCapture ? 202 : 201);
});
