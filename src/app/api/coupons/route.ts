import { NextResponse } from 'next/server';
import initialCoupons from '@/data/coupons.json';
import { Coupon } from '@/types/user';

let coupons: Coupon[] = [...(initialCoupons as Coupon[])];

export async function GET() {
  return NextResponse.json(coupons);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const newCoupon: Coupon = {
      ...body,
      code: body.code.toUpperCase(),
      isActive: body.isActive !== undefined ? body.isActive : true,
    };
    coupons.unshift(newCoupon);
    return NextResponse.json(newCoupon, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create coupon' }, { status: 400 });
  }
}

