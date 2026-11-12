import { describe, it, expect } from 'vitest';
import {
  formatPrice,
  formatCompactCurrency,
  calculateDiscountPercent,
} from '@/lib/format';

describe('format utilities', () => {
  it('formats INR price correctly', () => {
    const formatted = formatPrice(499);
    // Should contain ₹ and 499
    expect(formatted).toContain('499');
    expect(formatted).toContain('₹');
  });

  it('formats compact currency correctly', () => {
    expect(formatCompactCurrency(18450)).toBe('₹18k');
    expect(formatCompactCurrency(499)).toBe('₹499');
  });

  it('calculates discount percentage correctly', () => {
    expect(calculateDiscountPercent(499, 699)).toBe(29);
    expect(calculateDiscountPercent(500, 500)).toBe(0);
    expect(calculateDiscountPercent(600, 500)).toBe(0);
  });
});

