'use client';

import * as React from 'react';
import {
  Box,
  Grid,
  Typography,
  Button,
  IconButton,
  Divider,
} from '@mui/material';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import { useRouter } from 'next/navigation';
import { Product, Shade } from '@/types/product';
import { Review } from '@/types/user';
import { PageContainer } from '@/components/common/PageContainer';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { PriceTag } from '@/components/common/PriceTag';
import dynamic from 'next/dynamic';
import { RatingStars } from '@/components/common/RatingStars';
import { QuantityStepper } from '@/components/common/QuantityStepper';
import { ProductGallery } from '@/components/product/ProductGallery';
import { ShadeSelector } from '@/components/product/ShadeSelector';
import { PincodeChecker } from '@/components/product/PincodeChecker';
import { ProductInfoTabs } from '@/components/product/ProductInfoTabs';
import { ReviewList } from '@/components/product/ReviewList';
import { ProductGrid } from '@/components/product/ProductGrid';
import { SectionHeader } from '@/components/common/SectionHeader';

// Code-split write review modal
const ReviewForm = dynamic(
  () => import('@/components/product/ReviewForm').then((m) => m.ReviewForm),
  { ssr: false }
);
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addToCart } from '@/features/cart/cartSlice';
import {
  toggleWishlist,
  selectIsInWishlist,
} from '@/features/wishlist/wishlistSlice';
import { showNotification } from '@/features/ui/uiSlice';
import { formatPrice } from '@/lib/format';

interface ProductDetailClientProps {
  product: Product;
  relatedProducts: Product[];
  initialReviews: Review[];
}

export function ProductDetailClient({
  product,
  relatedProducts,
  initialReviews,
}: ProductDetailClientProps) {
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

  return (
    <PageContainer>
      {/* Breadcrumbs */}
      <Breadcrumbs items={breadcrumbItems} />

      {/* Main 2-Column Product Detail Layout */}
      <Grid container spacing={{ xs: 4, md: 6, lg: 8 }}>
        {/* Left Column: Gallery & Illustration */}
        <Grid item xs={12} md={6}>
          <ProductGallery
            illustrationType={product.illustrationType}
            tintBg={product.tintBg}
            image={product.image}
            name={product.name}
            shades={product.shades}
            selectedShade={selectedShade}
            onSelectShade={setSelectedShade}
          />
        </Grid>

        {/* Right Column: Information & Actions */}
        <Grid item xs={12} md={6}>
          {/* Category subtitle */}
          <Typography
            variant="caption"
            sx={{
              fontWeight: 700,
              letterSpacing: '0.12em',
              color: 'primary.main',
              display: 'block',
              mb: 1,
              textTransform: 'uppercase',
            }}
          >
            {product.category} {product.subtitle && `· ${product.subtitle}`}
          </Typography>

          {/* Product Title */}
          <Typography
            variant="h2"
            component="h1"
            sx={{
              fontFamily: 'var(--font-fraunces), serif',
              fontSize: { xs: '2rem', sm: '2.75rem' },
              fontWeight: 500,
              color: 'text.primary',
              lineHeight: 1.2,
              mb: 1.5,
            }}
          >
            {product.name}
          </Typography>

          {/* Rating & Reviews Anchor */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              mb: 2.5,
              cursor: 'pointer',
            }}
            onClick={handleScrollToReviews}
          >
            <RatingStars value={product.rating} />
            <Typography
              variant="body2"
              sx={{
                color: 'text.secondary',
                textDecoration: 'underline',
                fontSize: '0.875rem',
                '&:hover': { color: 'primary.main' },
              }}
            >
              Read reviews ({product.reviewCount})
            </Typography>
          </Box>

          {/* Price Tag with discount */}
          <Box sx={{ mb: 1 }}>
            <PriceTag
              price={product.price}
              originalPrice={product.originalPrice}
              discountPercent={product.discountPercent}
              showDiscount
              size="large"
            />
          </Box>

          <Typography
            variant="caption"
            sx={{ color: 'text.secondary', display: 'block', mb: 3 }}
          >
            Inclusive of all taxes
          </Typography>

          {/* Description snippet */}
          <Typography
            variant="body1"
            sx={{
              color: 'text.secondary',
              lineHeight: 1.6,
              mb: 3,
            }}
          >
            {product.description}
          </Typography>

          {/* Shade Selector */}
          {product.shades && product.shades.length > 0 && (
            <ShadeSelector
              shades={product.shades}
              selectedShade={selectedShade}
              onSelectShade={setSelectedShade}
            />
          )}

          {/* Actions: Quantity + Add to Bag + Wishlist */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              mt: 3,
              mb: 2,
            }}
          >
            <QuantityStepper
              value={quantity}
              onChange={setQuantity}
              size="medium"
            />

            <Button
              onClick={handleAddToCart}
              variant="contained"
              color="primary"
              size="large"
              fullWidth
              sx={{
                py: 1.5,
                borderRadius: '999px',
                fontSize: '1rem',
                fontWeight: 600,
              }}
            >
              Add to bag · {formatPrice(product.price * quantity)}
            </Button>

            <IconButton
              onClick={handleToggleWishlist}
              aria-label="Wishlist"
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '50%',
                p: 1.5,
                minWidth: 48,
                minHeight: 48,
                color: activeInWishlist ? 'primary.main' : 'text.primary',
                '&:hover': {
                  backgroundColor: 'blushSurface',
                  color: 'primary.main',
                },
              }}
            >
              {activeInWishlist ? <FavoriteIcon /> : <FavoriteBorderIcon />}
            </IconButton>
          </Box>

          {/* Buy Now Button */}
          <Button
            onClick={handleBuyNow}
            variant="outlined"
            color="secondary"
            size="large"
            fullWidth
            sx={{
              py: 1.5,
              borderRadius: '999px',
              fontSize: '1rem',
              fontWeight: 600,
              borderColor: 'text.primary',
              color: 'text.primary',
              '&:hover': {
                backgroundColor: 'blushSurface',
              },
            }}
          >
            Buy now
          </Button>

          {/* Pincode delivery checker */}
          <PincodeChecker />
        </Grid>
      </Grid>

      {/* Product Details Tabs (Description, How to use, Ingredients, Shipping & returns) */}
      <ProductInfoTabs
        description={product.description}
        howToUse={product.howToUse}
        ingredients={product.ingredients}
        shippingReturns={product.shippingReturns}
      />

      {/* Customer reviews section */}
      <Box ref={reviewsRef}>
        <ReviewList
          rating={product.rating}
          reviewCount={product.reviewCount}
          reviews={reviews}
          onWriteReview={() => setIsReviewOpen(true)}
        />
      </Box>

      {/* Write Review Dialog */}
      <ReviewForm
        open={isReviewOpen}
        onClose={() => setIsReviewOpen(false)}
        productId={product.id}
        productName={product.name}
      />

      {/* Related Products: You may also like */}
      {relatedProducts.length > 0 && (
        <Box sx={{ mt: 10, mb: 6 }}>
          <SectionHeader
            title="You may also like"
            actionText="View all"
            actionHref="/shop"
          />
          <ProductGrid
            products={relatedProducts}
            columns={{ xs: 12, sm: 6, md: 6, lg: 3 }}
          />
        </Box>
      )}
    </PageContainer>
  );
}

