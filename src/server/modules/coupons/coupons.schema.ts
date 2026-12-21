import 'server-only';
import { z } from 'zod';

export const createCouponSchema = z.object({
  code: z.string().min(2, 'Coupon code is required').max(32),
  discountPercent: z.coerce.number().int().min(1).max(90),
  minOrderAmount: z.coerce.number().nonnegative().optional(),
  maxDiscount: z.coerce.number().positive().optional(),
  description: z.string().optional(),
  isActive: z.boolean().optional().default(true),
});

export const validateCouponSchema = z.object({
  code: z.string().min(1, 'Coupon code is required'),
  orderAmount: z.coerce.number().nonnegative(),
});

export type CreateCouponInput = z.infer<typeof createCouponSchema>;
export type ValidateCouponInput = z.infer<typeof validateCouponSchema>;
