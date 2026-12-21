import { NextRequest } from 'next/server';
import { requireAdminSession } from '@/server/modules/auth';
import {
  initiateRefundSchema,
  paymentsService,
} from '@/server/modules/payments';
import { checkRateLimit, successResponse, validateBody } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';

export const dynamic = 'force-dynamic';

export const POST = withErrorHandler(
  async (request: NextRequest, context: { params: { id: string } }) => {
    const session = requireAdminSession();
    await checkRateLimit(request, {
      keyPrefix: 'admin-order-refund',
      limit: 15,
      windowMs: 60_000,
    });

    const decodedId = decodeURIComponent(context.params.id);
    const input = await validateBody(initiateRefundSchema, request);
    const updatedOrder = await paymentsService.initiateRefund(
      decodedId,
      session.userId,
      input
    );
    return successResponse(updatedOrder);
  }
);
