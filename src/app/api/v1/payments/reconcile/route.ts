import { NextRequest } from 'next/server';
import { requireAdminSession } from '@/server/modules/auth';
import {
  paymentsService,
  reconcilePaymentsSchema,
} from '@/server/modules/payments';
import { checkRateLimit, successResponse, ValidationError } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';

export const dynamic = 'force-dynamic';

export const POST = withErrorHandler(async (request: NextRequest) => {
  const session = requireAdminSession();
  await checkRateLimit(request, {
    keyPrefix: 'admin-payments-reconcile',
    limit: 10,
    windowMs: 60_000,
  });

  const rawBody = await request.text();
  let parsed = {};
  if (rawBody.trim()) {
    let rawJson: unknown;
    try {
      rawJson = JSON.parse(rawBody);
    } catch {
      throw new ValidationError('Invalid JSON request body.');
    }
    const result = reconcilePaymentsSchema.safeParse(rawJson);
    if (!result.success) {
      throw new ValidationError(result.error.issues[0]?.message || 'Invalid reconcile payload.');
    }
    parsed = result.data;
  }

  const summary = await paymentsService.reconcilePendingIntents(
    parsed,
    session.userId
  );
  return successResponse(summary);
});
