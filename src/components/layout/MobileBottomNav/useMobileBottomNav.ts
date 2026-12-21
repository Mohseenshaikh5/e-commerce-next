'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectCartItemCount } from '@/features/cart';
import { selectWishlistCount } from '@/features/wishlist';
import { selectIsAuthenticated, useRequireAuth } from '@/features/auth';
import { toggleCartDrawer } from '@/features/ui/uiSlice';

const HIDDEN_PREFIXES = ['/admin', '/checkout', '/login', '/register'];

export function useMobileBottomNav() {
  const pathname = usePathname() || '/';
  const dispatch = useAppDispatch();
  const { requireAuth } = useRequireAuth();

  const cartCount = useAppSelector(selectCartItemCount);
  const wishlistCount = useAppSelector(selectWishlistCount);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);

  const isHidden = HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  const handleOpenBag = () => {
    if (!requireAuth('Please sign in to access your shopping bag.')) {
      return;
    }
    dispatch(toggleCartDrawer());
  };

  return {
    pathname,
    isHidden,
    cartCount: mounted ? cartCount : 0,
    wishlistCount: mounted ? wishlistCount : 0,
    accountHref: mounted && isAuthenticated ? '/account' : '/login',
    handleOpenBag,
  };
}
