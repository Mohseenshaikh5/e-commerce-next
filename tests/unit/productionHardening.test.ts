import { describe, expect, it, vi, beforeEach } from 'vitest';
import { Coupon, CouponDiscountType } from '@prisma/client';
import type { NextRequest } from 'next/server';

vi.mock('server-only', () => ({}));

import { evaluateCouponDiscountPaise } from '@/server/modules/coupons/couponDiscount';
import { checkRateLimit } from '@/server/lib/http/rateLimit';

function makeCoupon(overrides: Partial<Coupon> = {}): Coupon {
  return {
    id: 'cpn_1',
    code: 'TESTCOUPON',
    description: 'Test coupon',
    discountType: CouponDiscountType.PERCENTAGE,
    discountValue: 20,
    minOrderAmountPaise: null,
    maxDiscountPaise: null,
    usageLimit: null,
    usageCount: 0,
    isActive: true,
    startsAt: null,
    expiresAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

function makeMockRequest(ip = '203.0.113.10'): NextRequest {
  return {
    headers: new Headers({ 'x-forwarded-for': ip }),
  } as unknown as NextRequest;
}

describe('Production Hardening: Coupons & Distributed Rate Limiter', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
  });

  it('supports PERCENTAGE and FIXED coupons with caps, date windows, and usage limits', () => {
    const subtotalPaise = 200000; // ₹2000

    // PERCENTAGE with cap
    const pct = evaluateCouponDiscountPaise(
      makeCoupon({ discountType: CouponDiscountType.PERCENTAGE, discountValue: 25, maxDiscountPaise: 30000 }),
      subtotalPaise
    );
    expect(pct).toEqual({ valid: true, discountPaise: 30000 });

    // FIXED discount capped at subtotal
    const fixed = evaluateCouponDiscountPaise(
      makeCoupon({ discountType: CouponDiscountType.FIXED, discountValue: 50000 }),
      subtotalPaise
    );
    expect(fixed).toEqual({ valid: true, discountPaise: 50000 });

    const fixedCapped = evaluateCouponDiscountPaise(
      makeCoupon({ discountType: CouponDiscountType.FIXED, discountValue: 500000 }),
      subtotalPaise
    );
    expect(fixedCapped).toEqual({ valid: true, discountPaise: 200000 });

    // Future startsAt rejected
    const future = evaluateCouponDiscountPaise(
      makeCoupon({ startsAt: new Date(Date.now() + 60_000) }),
      subtotalPaise
    );
    expect(future.valid).toBe(false);
    expect(future.reason).toMatch(/not active yet/i);

    // Expired expiresAt rejected
    const expired = evaluateCouponDiscountPaise(
      makeCoupon({ expiresAt: new Date(Date.now() - 60_000) }),
      subtotalPaise
    );
    expect(expired.valid).toBe(false);
    expect(expired.reason).toMatch(/expired/i);

    // Exhausted usageLimit rejected
    const exhausted = evaluateCouponDiscountPaise(
      makeCoupon({ usageLimit: 5, usageCount: 5 }),
      subtotalPaise
    );
    expect(exhausted.valid).toBe(false);
    expect(exhausted.reason).toMatch(/usage limit/i);
  });

  it('enforces in-memory rate limits when Upstash is unconfigured', async () => {
    const req = makeMockRequest('198.51.100.7');
    await expect(
      checkRateLimit(req, { keyPrefix: 'test-mem', limit: 2, windowMs: 60_000 })
    ).resolves.toBeUndefined();
    await expect(
      checkRateLimit(req, { keyPrefix: 'test-mem', limit: 2, windowMs: 60_000 })
    ).resolves.toBeUndefined();
    await expect(
      checkRateLimit(req, { keyPrefix: 'test-mem', limit: 2, windowMs: 60_000 })
    ).rejects.toThrow(/Too many requests/i);
  });

  it('uses Upstash Redis REST pipeline when UPSTASH_REDIS_REST_* env vars are configured', async () => {
    process.env.UPSTASH_REDIS_REST_URL = 'https://example-redis.upstash.io';
    process.env.UPSTASH_REDIS_REST_TOKEN = 'test_token';

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => [{ result: 1 }, { result: 1 }],
    } as unknown as Response);

    const req = makeMockRequest('198.51.100.99');
    await expect(
      checkRateLimit(req, { keyPrefix: 'test-upstash', limit: 5, windowMs: 60_000 })
    ).resolves.toBeUndefined();
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => [{ result: 6 }, { result: 0 }],
    } as unknown as Response);

    await expect(
      checkRateLimit(req, { keyPrefix: 'test-upstash', limit: 5, windowMs: 60_000 })
    ).rejects.toThrow(/Too many requests/i);
  });
});
