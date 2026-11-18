'use client';

import * as React from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  selectCartItems,
  selectCartItemCount,
  selectCartSubtotal,
  selectAppliedCoupon,
  selectDiscountPercent,
  addToCart,
  removeFromCart,
  updateQuantity,
  applyCoupon,
  removeCoupon,
  clearCart,
} from '../store/cartSlice';
import { CartItem } from '@/types/cart';

export function useCart() {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectCartItems);
  const itemCount = useAppSelector(selectCartItemCount);
  const subtotal = useAppSelector(selectCartSubtotal);
  const appliedCoupon = useAppSelector(selectAppliedCoupon);
  const discountPercent = useAppSelector(selectDiscountPercent);

  const handleAddToCart = React.useCallback(
    (item: CartItem) => {
      dispatch(addToCart(item));
    },
    [dispatch]
  );

  const handleRemoveFromCart = React.useCallback(
    (id: string) => {
      dispatch(removeFromCart(id));
    },
    [dispatch]
  );

  const handleUpdateQuantity = React.useCallback(
    (id: string, quantity: number) => {
      dispatch(updateQuantity({ id, quantity }));
    },
    [dispatch]
  );

  const handleApplyCoupon = React.useCallback(
    (code: string, discountPercent: number) => {
      dispatch(applyCoupon({ code, discountPercent }));
    },
    [dispatch]
  );

  const handleRemoveCoupon = React.useCallback(() => {
    dispatch(removeCoupon());
  }, [dispatch]);

  const handleClearCart = React.useCallback(() => {
    dispatch(clearCart());
  }, [dispatch]);

  return {
    items,
    itemCount,
    subtotal,
    appliedCoupon,
    discountPercent,
    addToCart: handleAddToCart,
    removeFromCart: handleRemoveFromCart,
    updateQuantity: handleUpdateQuantity,
    applyCoupon: handleApplyCoupon,
    removeCoupon: handleRemoveCoupon,
    clearCart: handleClearCart,
  };
}

