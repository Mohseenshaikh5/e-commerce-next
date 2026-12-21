import 'server-only';
import { Coupon as PrismaCoupon, CouponDiscountType } from '@prisma/client';
import type { Coupon } from '@/types/user';
import { ConflictError } from '../../lib/errors/AppError';
import { evaluateCouponDiscountPaise } from './couponDiscount';
import { couponsRepository, CouponsRepository } from './coupons.repository';
import { CreateCouponInput } from './coupons.schema';

function mapCouponToDto(c: PrismaCoupon): Coupon {
  return {
    code: c.code,
    discountPercent: c.discountValue,
    maxDiscount: c.maxDiscountPaise ? Math.round(c.maxDiscountPaise / 100) : undefined,
    minOrderAmount: c.minOrderAmountPaise
      ? Math.round(c.minOrderAmountPaise / 100)
      : undefined,
    description: c.description,
    expiresAt: c.expiresAt?.toISOString(),
    isActive: c.isActive,
  };
}

export class CouponsService {
  constructor(private readonly repository: CouponsRepository = couponsRepository) {}

  async listCoupons(): Promise<Coupon[]> {
    const rows = await this.repository.findAll();
    return rows.map(mapCouponToDto);
  }

  async validateCoupon(
    code: string,
    orderAmountRupees: number
  ): Promise<{ valid: boolean; coupon?: Coupon; message: string }> {
    const upperCode = code.toUpperCase().trim();
    const row = await this.repository.findByCode(upperCode);
    const orderPaise = Math.round(orderAmountRupees * 100);
    const evaluation = evaluateCouponDiscountPaise(row, orderPaise);

    if (!evaluation.valid || !row) {
      return {
        valid: false,
        message: evaluation.reason || 'Invalid or inactive coupon code',
      };
    }

    const label =
      row.discountType === CouponDiscountType.FIXED
        ? `₹${Math.round(row.discountValue / 100)} discount applied successfully!`
        : `${row.discountValue}% discount applied successfully!`;

    return {
      valid: true,
      coupon: mapCouponToDto(row),
      message: label,
    };
  }

  async createCoupon(input: CreateCouponInput): Promise<Coupon> {
    const code = input.code.toUpperCase().trim();
    const existing = await this.repository.findByCode(code);
    if (existing) {
      throw new ConflictError(`Coupon code "${code}" already exists`);
    }

    const row = await this.repository.create({
      code,
      description:
        input.description?.trim() ||
        `${input.discountPercent}% off${
          input.minOrderAmount ? ` on orders above ₹${input.minOrderAmount}` : ''
        }`,
      discountValue: input.discountPercent,
      minOrderAmountPaise: input.minOrderAmount
        ? Math.round(input.minOrderAmount * 100)
        : null,
      maxDiscountPaise: input.maxDiscount
        ? Math.round(input.maxDiscount * 100)
        : null,
      isActive: input.isActive,
    });

    return mapCouponToDto(row);
  }
}

export const couponsService = new CouponsService();
