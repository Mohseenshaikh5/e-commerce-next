'use client';

import * as React from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  selectIsCartDrawerOpen,
  setCartDrawerOpen,
} from '@/features/ui/uiSlice';
import {
  selectCartItems,
  removeFromCart,
  updateQuantity,
} from '../../store/cartSlice';
import { useCartTotals } from '../../hooks/useCartTotals';

export function useCartDrawer() {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector(selectIsCartDrawerOpen);
  const items = useAppSelector(selectCartItems);
  const totals = useCartTotals();

  const handleClose = React.useCallback(() => {
    dispatch(setCartDrawerOpen(false));
  }, [dispatch]);

  const handleUpdateQuantity = React.useCallback(
    (id: string, quantity: number) => {
      dispatch(updateQuantity({ id, quantity }));
    },
    [dispatch]
  );

  const handleRemove = React.useCallback(
    (id: string) => {
      dispatch(removeFromCart(id));
    },
    [dispatch]
  );

  return {
    isOpen,
    items,
    totals,
    handleClose,
    handleUpdateQuantity,
    handleRemove,
  };
}

