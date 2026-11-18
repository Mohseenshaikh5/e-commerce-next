'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Product, Shade } from '@/types/product';
import { Review } from '@/types/user';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addToCart } from '@/features/cart/cartSlice';
import {
  toggleWishlist,
  selectIsInWishlist,
} from '@/features/wishlist/wishlistSlice';
import { showNotification } from '@/features/ui/uiSlice';

export function useProductDetail(
  product: Product,
  initialReviews: Review[]
) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const isInWishlist = useAppSelector(selectIsInWishlist(product.id));

  // Client hydration guard for persisted storage
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);

  const activeInWishlist = mounted ? isInWishlist : false;

  // Selected shade state
  const [selectedShade, setSelectedShade] = React.useState<Shade>(
    product.shades && product.shades.length > 0
      ? product.shades[0]
      : { id: 'default', name: 'Default', hex: '#B5485D' }
  );

  // Quantity state
  const [quantity, setQuantity] = React.useState(1);

  // Review modal state
  const [isReviewOpen, setIsReviewOpen] = React.useState(false);
  const [reviews, setReviews] = React.useState<Review[]>(initialReviews);

  const reviewsRef = React.useRef<HTMLDivElement>(null);

  const handleScrollToReviews = () => {
    reviewsRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleAddToCart = () => {
    const itemId = product.shades?.length
      ? `${product.id}_${selectedShade.id}`
      : product.id;

    dispatch(
      addToCart({
        id: itemId,
        productId: product.id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        originalPrice: product.originalPrice,
        shade: product.shades?.length ? selectedShade : undefined,
        quantity,
        subtitle: product.subtitle,
        illustrationType: product.illustrationType,
        image: product.image,
        tintBg: product.tintBg,
      })
    );

    dispatch(
      showNotification({
        message: `Added ${quantity}x ${product.name} to your bag`,
        severity: 'success',
      })
    );
  };

  const handleBuyNow = () => {
    handleAddToCart();
    router.push('/checkout');
  };

  const handleToggleWishlist = () => {
    dispatch(toggleWishlist(product));
    dispatch(
      showNotification({
        message: isInWishlist ? 'Removed from wishlist' : 'Added to wishlist',
        severity: 'info',
      })
    );
  };

  const breadcrumbItems = [
    { label: product.category, href: `/shop/${product.categorySlug}` },
    { label: product.name },
  ];

  return {
    activeInWishlist,
    selectedShade,
    setSelectedShade,
    quantity,
    setQuantity,
    isReviewOpen,
    setIsReviewOpen,
    reviews,
    setReviews,
    reviewsRef,
    handleScrollToReviews,
    handleAddToCart,
    handleBuyNow,
    handleToggleWishlist,
    breadcrumbItems,
  };
}

