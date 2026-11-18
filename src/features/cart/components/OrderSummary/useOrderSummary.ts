'use client';

import { useCartTotals } from '../../hooks/useCartTotals';

export function useOrderSummary() {
  const totals = useCartTotals();

  const progress = Math.min(
    100,
    Math.round(
      ((totals.subtotal - totals.discount) / totals.freeShippingThreshold) * 100
    )
  );

  return {
    totals,
    progress,
  };
}

