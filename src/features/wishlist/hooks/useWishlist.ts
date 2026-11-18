'use client';

import * as React from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { Product } from '@/types/product';
import {
  selectWishlistItems,
  selectWishlistCount,
  addToWishlist,
  removeFromWishlist,
  toggleWishlist,
} from '../store/wishlistSlice';

export function useWishlist() {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectWishlistItems);
  const count = useAppSelector(selectWishlistCount);

  const isInWishlist = React.useCallback(
    (productId: string) => items.some((item) => item.id === productId),
    [items]
  );

  const handleAdd = React.useCallback(
    (product: Product) => {
      dispatch(addToWishlist(product));
    },
    [dispatch]
  );

  const handleRemove = React.useCallback(
    (id: string) => {
      dispatch(removeFromWishlist(id));
    },
    [dispatch]
  );

  const handleToggle = React.useCallback(
    (product: Product) => {
      dispatch(toggleWishlist(product));
    },
    [dispatch]
  );

  return {
    items,
    count,
    isInWishlist,
    addToWishlist: handleAdd,
    removeFromWishlist: handleRemove,
    toggleWishlist: handleToggle,
  };
}

