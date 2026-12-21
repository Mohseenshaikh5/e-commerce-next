import { NextRequest } from 'next/server';
import { couponsService, createCouponSchema } from '@/server/modules/coupons';
import { requireAdminSession } from '@/server/modules/auth';
import { successResponse, validateBody } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';

export const dynamic = 'force-dynamic';

export const GET = withErrorHandler(async (_request: NextRequest) => {
  requireAdminSession();
  const coupons = await couponsService.listCoupons();
  return successResponse(coupons);
});

export const POST = withErrorHandler(async (request: NextRequest) => {
  requireAdminSession();
  const input = await validateBody(createCouponSchema, request);
  const coupon = await couponsService.createCoupon(input);
  return successResponse(coupon, undefined, 201);
});
