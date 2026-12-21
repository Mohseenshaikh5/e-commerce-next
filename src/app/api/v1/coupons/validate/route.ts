import { NextRequest } from 'next/server';
import { couponsService, validateCouponSchema } from '@/server/modules/coupons';
import { checkRateLimit, successResponse, validateBody } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';

export const dynamic = 'force-dynamic';

export const POST = withErrorHandler(async (request: NextRequest) => {
  await checkRateLimit(request, { keyPrefix: 'coupon-validate', limit: 20, windowMs: 60_000 });
  const { code, orderAmount } = await validateBody(validateCouponSchema, request);
  const result = await couponsService.validateCoupon(code, orderAmount);
  return successResponse(result);
});
