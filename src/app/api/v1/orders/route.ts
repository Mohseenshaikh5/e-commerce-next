import { NextRequest } from 'next/server';
import { createOrderSchema, ordersService } from '@/server/modules/orders';
import { requireAdminSession, requireAuthSession } from '@/server/modules/auth';
import { checkRateLimit, successResponse, validateBody } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';

export const dynamic = 'force-dynamic';

export const GET = withErrorHandler(async (request: NextRequest) => {
  const { searchParams } = new URL(request.url);
  const scope = searchParams.get('scope');
  const requestedEmail = searchParams.get('email') || undefined;

  if (scope === 'admin') {
    requireAdminSession();
    const orders = await ordersService.listOrders(requestedEmail);
    return successResponse(orders);
  }

  const session = requireAuthSession();
  const orders = await ordersService.listOrders(session.email, session.userId);
  return successResponse(orders);
});

export const POST = withErrorHandler(async (request: NextRequest) => {
  const session = requireAuthSession();
  await checkRateLimit(request, { keyPrefix: 'order-create', limit: 10, windowMs: 60_000 });
  const input = await validateBody(createOrderSchema, request);
  const created = await ordersService.createOrder(input, session.userId);
  return successResponse(created, undefined, 201);
});
