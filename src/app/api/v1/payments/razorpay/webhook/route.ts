import { NextRequest } from 'next/server';
import { paymentsService } from '@/server/modules/payments';
import { successResponse, UnauthorizedError } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';

export const dynamic = 'force-dynamic';

export const POST = withErrorHandler(async (request: NextRequest) => {
  const signature = request.headers.get('x-razorpay-signature');
  if (!signature) {
    throw new UnauthorizedError('Missing Razorpay webhook signature.');
  }

  const eventId = request.headers.get('x-razorpay-event-id') || undefined;
  const rawBody = await request.text();

  const result = await paymentsService.handleRazorpayWebhook(
    rawBody,
    signature,
    eventId
  );

  return successResponse(result);
});
