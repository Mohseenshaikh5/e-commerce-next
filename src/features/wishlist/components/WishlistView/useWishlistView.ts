'use client';

import * as React from 'react';
import { useAppSelector } from '@/store/hooks';
import { useProtectedRoute } from '@/features/auth';
import { selectWishlistItems } from '../../store/wishlistSlice';

export function useWishlistView() {
  useProtectedRoute('Please sign in to view your wishlist.');
  const [mounted, setMounted] = React.useState(false);
  const wishlistItems = useAppSelector(selectWishlistItems);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  return {
    mounted,
    wishlistItems,
  };
}
