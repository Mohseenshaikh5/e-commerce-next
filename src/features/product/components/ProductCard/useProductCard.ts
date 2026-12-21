'use client';

import * as React from 'react';
import { Product } from '@/types/product';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addToCart } from '@/features/cart';
import { useRequireAuth } from '@/features/auth';
import {
  toggleWishlist,
  selectIsInWishlist,
} from '@/features/wishlist';
import { showNotification } from '@/features/ui/uiSlice';

export function useProductCard(product: Product) {
  const dispatch = useAppDispatch();
  const { requireAuth } = useRequireAuth();
  const isInWishlist = useAppSelector(selectIsInWishlist(product.id));
  const [added, setAdded] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const activeInWishlist = mounted ? isInWishlist : false;

  const handleAddBag = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!requireAuth('Please sign in to add products to your bag.')) {
      return;
    }

    dispatch(
      addToCart({
        id: product.shades?.length
          ? `${product.id}_${product.shades[0].id}`
          : product.id,
        productId: product.id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        originalPrice: product.originalPrice,
        shade: product.shades?.length ? product.shades[0] : undefined,
        quantity: 1,
        subtitle: product.subtitle,
        illustrationType: product.illustrationType,
        image: product.image,
        tintBg: product.tintBg,
      })
    );

    setAdded(true);
    dispatch(
      showNotification({
        message: `Added ${product.name} to your bag`,
        severity: 'success',
      })
    );

    setTimeout(() => {
      setAdded(false);
    }, 1500);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!requireAuth('Please sign in to manage your wishlist.')) {
      return;
    }

    dispatch(toggleWishlist(product));
    dispatch(
      showNotification({
        message: isInWishlist
          ? 'Removed from wishlist'
          : 'Added to wishlist',
        severity: 'info',
      })
    );
  };

  return {
    added,
    activeInWishlist,
    handleAddBag,
    handleToggleWishlist,
  };
}
