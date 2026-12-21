import 'server-only';
import { Coupon as PrismaCoupon, CouponDiscountType } from '@prisma/client';
import { prisma } from '../../db/prisma';

export class CouponsRepository {
  async findAll(): Promise<PrismaCoupon[]> {
    return prisma.coupon.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByCode(code: string): Promise<PrismaCoupon | null> {
    return prisma.coupon.findUnique({
      where: { code: code.toUpperCase().trim() },
    });
  }

  async create(data: {
    code: string;
    description: string;
    discountValue: number;
    minOrderAmountPaise: number | null;
    maxDiscountPaise: number | null;
    isActive: boolean;
  }): Promise<PrismaCoupon> {
    return prisma.coupon.create({
      data: {
        code: data.code,
        description: data.description,
        discountType: CouponDiscountType.PERCENTAGE,
        discountValue: data.discountValue,
        minOrderAmountPaise: data.minOrderAmountPaise,
        maxDiscountPaise: data.maxDiscountPaise,
        isActive: data.isActive,
      },
    });
  }
}

export const couponsRepository = new CouponsRepository();
