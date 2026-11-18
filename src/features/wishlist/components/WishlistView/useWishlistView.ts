'use client';

import * as React from 'react';
import { useAppSelector } from '@/store/hooks';
import { selectWishlistItems } from '../../store/wishlistSlice';

export function useWishlistView() {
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

