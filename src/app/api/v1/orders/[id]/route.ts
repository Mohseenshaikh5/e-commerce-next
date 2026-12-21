import { NextRequest } from 'next/server';
import { ordersService, updateOrderStatusSchema } from '@/server/modules/orders';
import {
  requireAdminSession,
  requireAuthSession,
} from '@/server/modules/auth';
import { ForbiddenError, successResponse, validateBody } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';

export const dynamic = 'force-dynamic';

export const GET = withErrorHandler(
  async (request: NextRequest, context: { params: { id: string } }) => {
    const { searchParams } = new URL(request.url);
    const scope = searchParams.get('scope');
    const decodedId = decodeURIComponent(context.params.id);

    if (scope === 'admin') {
      requireAdminSession();
      const order = await ordersService.getOrderById(decodedId);
      return successResponse(order);
    }

    const session = requireAuthSession();
    const order = await ordersService.getOrderById(decodedId);

    if (order.customer.email.toLowerCase() !== session.email.toLowerCase()) {
      throw new ForbiddenError('You do not have permission to view this order.');
    }

    return successResponse(order);
  }
);

export const PATCH = withErrorHandler(
  async (request: NextRequest, context: { params: { id: string } }) => {
    requireAdminSession();
    const decodedId = decodeURIComponent(context.params.id);
    const body = await validateBody(updateOrderStatusSchema, request);
    const updated = await ordersService.updateOrderStatus(decodedId, body.status);
    return successResponse(updated);
  }
);
