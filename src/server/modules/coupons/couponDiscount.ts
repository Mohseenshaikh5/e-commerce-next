import 'server-only';
import { Coupon, CouponDiscountType } from '@prisma/client';

export interface CouponEvaluationResult {
  valid: boolean;
  discountPaise: number;
  reason?: string;
}

/**
 * Shared server-side coupon eligibility and discount calculator supporting both
 * PERCENTAGE and FIXED coupons, validity windows, usage caps, and min order rules.
 */
export function evaluateCouponDiscountPaise(
  coupon: Coupon | null,
  subtotalPaise: number,
  now: Date = new Date()
): CouponEvaluationResult {
  if (!coupon || !coupon.isActive) {
    return {
      valid: false,
      discountPaise: 0,
      reason: 'Invalid or inactive coupon code',
    };
  }

  if (coupon.startsAt && now < coupon.startsAt) {
    return {
      valid: false,
      discountPaise: 0,
      reason: 'This coupon is not active yet',
    };
  }

  if (coupon.expiresAt && now > coupon.expiresAt) {
    return {
      valid: false,
      discountPaise: 0,
      reason: 'This coupon has expired',
    };
  }

  if (coupon.usageLimit !== null && coupon.usageCount >= coupon.usageLimit) {
    return {
      valid: false,
      discountPaise: 0,
      reason: 'Coupon usage limit has been reached',
    };
  }

  if (coupon.minOrderAmountPaise && subtotalPaise < coupon.minOrderAmountPaise) {
    const minRupees = Math.round(coupon.minOrderAmountPaise / 100);
    return {
      valid: false,
      discountPaise: 0,
      reason: `Minimum order amount of ₹${minRupees} required for this coupon`,
    };
  }

  let discountPaise =
    coupon.discountType === CouponDiscountType.FIXED
      ? coupon.discountValue
      : Math.round((subtotalPaise * coupon.discountValue) / 100);

  if (coupon.maxDiscountPaise && discountPaise > coupon.maxDiscountPaise) {
    discountPaise = coupon.maxDiscountPaise;
  }

  discountPaise = Math.max(0, Math.min(discountPaise, subtotalPaise));

  return {
    valid: true,
    discountPaise,
  };
}
