import { NextResponse } from 'next/server';
import initialCoupons from '@/data/coupons.json';
import { Coupon } from '@/types/user';

export async function POST(request: Request) {
  try {
    const { code, orderAmount } = await request.json();
    const upperCode = (code || '').toUpperCase().trim();

    const coupons: Coupon[] = initialCoupons as Coupon[];
    const coupon = coupons.find(
      (c) => c.code === upperCode && c.isActive
    );

    if (!coupon) {
      return NextResponse.json(
        { valid: false, message: 'Invalid or inactive coupon code' },
        { status: 200 }
      );
    }

    if (coupon.minOrderAmount && orderAmount < coupon.minOrderAmount) {
      return NextResponse.json(
        {
          valid: false,
          message: `Minimum order amount of ₹${coupon.minOrderAmount} required for this coupon`,
        },
        { status: 200 }
      );
    }

    return NextResponse.json({
      valid: true,
      coupon,
      message: `${coupon.discountPercent}% discount applied successfully!`,
    });
  } catch {
    return NextResponse.json(
      { valid: false, message: 'Failed to validate coupon' },
      { status: 400 }
    );
  }
}

