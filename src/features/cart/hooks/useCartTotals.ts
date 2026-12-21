'use client';

import { useAppSelector } from '@/store/hooks';
import { useGetStoreSettingsQuery } from '@/store/api/adminApi';
import {
  selectCartItemCount,
  selectCartSubtotal,
  selectAppliedCoupon,
  selectDiscountPercent,
} from '../store/cartSlice';
import { siteConfig } from '@/config/site';
import { CartTotals } from '@/types/cart';

export function useCartTotals(): CartTotals {
  const itemCount = useAppSelector(selectCartItemCount);
  const subtotal = useAppSelector(selectCartSubtotal);
  const appliedCoupon = useAppSelector(selectAppliedCoupon);
  const discountPercent = useAppSelector(selectDiscountPercent);
  const { data: settings } = useGetStoreSettingsQuery();

  const discount = Math.round((subtotal * discountPercent) / 100);
  const netSubtotal = Math.max(0, subtotal - discount);

  const freeShippingThreshold =
    settings?.freeShippingThreshold ?? siteConfig.commerce.freeShippingThreshold;
  const standardShippingFee =
    settings?.standardShippingFee ?? siteConfig.commerce.standardShippingFee;
  const hasFreeShipping = subtotal > 0 && netSubtotal >= freeShippingThreshold;

  const shipping =
    subtotal === 0 ? 0 : hasFreeShipping ? 0 : standardShippingFee;

  const codFee = 0; // standard 0 or conditional
  const total = netSubtotal + shipping + codFee;

  const amountNeededForFreeShipping = Math.max(
    0,
    freeShippingThreshold - netSubtotal
  );

  return {
    subtotal,
    itemCount,
    discount,
    shipping,
    codFee,
    total,
    appliedCoupon,
    freeShippingThreshold,
    amountNeededForFreeShipping,
    hasFreeShipping,
  };
}
