import { describe, it, expect } from 'vitest';
import { siteConfig } from '@/config/site';

describe('Cart Totals Calculations', () => {
  it('correctly checks free shipping threshold', () => {
    const threshold = siteConfig.commerce.freeShippingThreshold; // 500
    expect(threshold).toBe(500);

    const subtotalBelow = 499;
    const subtotalAbove = 549;

    expect(subtotalBelow >= threshold).toBe(false);
    expect(subtotalAbove >= threshold).toBe(true);

    const shippingFee = subtotalBelow >= threshold ? 0 : siteConfig.commerce.standardShippingFee;
    expect(shippingFee).toBe(50);

    const freeShipping = subtotalAbove >= threshold ? 0 : siteConfig.commerce.standardShippingFee;
    expect(freeShipping).toBe(0);
  });

  it('correctly calculates order total with coupon discount', () => {
    const subtotal = 1000;
    const discountPercent = 20; // GLOW20
    const discount = (subtotal * discountPercent) / 100; // 200
    const net = subtotal - discount; // 800
    const shipping = net >= siteConfig.commerce.freeShippingThreshold ? 0 : siteConfig.commerce.standardShippingFee;
    const total = net + shipping;

    expect(discount).toBe(200);
    expect(shipping).toBe(0);
    expect(total).toBe(800);
  });
});

