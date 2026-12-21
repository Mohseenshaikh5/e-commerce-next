import 'server-only';
import { Coupon as PrismaCoupon } from '@prisma/client';
import type { Coupon } from '@/types/user';
import { ConflictError } from '../../lib/errors/AppError';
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

    if (!row || !row.isActive) {
      return {
        valid: false,
        message: 'Invalid or inactive coupon code',
      };
    }

    const now = new Date();
    if (row.startsAt && now < row.startsAt) {
      return { valid: false, message: 'This coupon is not active yet' };
    }
    if (row.expiresAt && now > row.expiresAt) {
      return { valid: false, message: 'This coupon has expired' };
    }
    if (row.usageLimit !== null && row.usageCount >= row.usageLimit) {
      return { valid: false, message: 'Coupon usage limit has been reached' };
    }

    const orderPaise = Math.round(orderAmountRupees * 100);
    if (row.minOrderAmountPaise && orderPaise < row.minOrderAmountPaise) {
      const minRupees = Math.round(row.minOrderAmountPaise / 100);
      return {
        valid: false,
        message: `Minimum order amount of ₹${minRupees} required for this coupon`,
      };
    }

    return {
      valid: true,
      coupon: mapCouponToDto(row),
      message: `${row.discountValue}% discount applied successfully!`,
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
