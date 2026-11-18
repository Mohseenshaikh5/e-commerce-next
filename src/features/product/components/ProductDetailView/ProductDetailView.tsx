'use client';

import * as React from 'react';
import {
  Box,
  Grid,
  Typography,
  Button,
  IconButton,
} from '@mui/material';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import dynamic from 'next/dynamic';
import { PageContainer } from '@/components/common/PageContainer';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { PriceTag } from '@/components/common/PriceTag';
import { RatingStars } from '@/components/common/RatingStars';
import { QuantityStepper } from '@/components/common/QuantityStepper';
import { SectionHeader } from '@/components/common/SectionHeader';
import { formatPrice } from '@/lib/format';
import { ProductGallery } from '../ProductGallery';
import { ShadeSelector } from '../ShadeSelector';
import { PincodeChecker } from '../PincodeChecker';
import { ProductInfoTabs } from '../ProductInfoTabs';
import { ReviewList } from '../ReviewList';
import { ProductGrid } from '../ProductGrid';
import { ProductDetailViewProps } from './ProductDetailView.types';
import { useProductDetail } from './useProductDetail';
import {
  categorySubtitleStyles,
  productTitleStyles,
  reviewsAnchorStyles,
  reviewLinkTextStyles,
  priceTagBoxStyles,
  taxInclusiveStyles,
  descriptionStyles,
  actionsRowStyles,
  addToBagButtonStyles,
  getWishlistButtonStyles,
  buyNowButtonStyles,
  relatedSectionStyles,
} from './ProductDetailView.styles';

// Code-split write review modal
const ReviewForm = dynamic(
  () => import('../ReviewForm').then((m) => m.ReviewForm),
  { ssr: false }
);

export function ProductDetailView({
  product,
  relatedProducts,
  initialReviews,
}: ProductDetailViewProps) {
  const {
    activeInWishlist,
    selectedShade,
    setSelectedShade,
    quantity,
    setQuantity,
    isReviewOpen,
    setIsReviewOpen,
    reviews,
    reviewsRef,
    handleScrollToReviews,
    handleAddToCart,
    handleBuyNow,
    handleToggleWishlist,
    breadcrumbItems,
  } = useProductDetail(product, initialReviews);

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
          <Typography variant="caption" sx={categorySubtitleStyles}>
            {product.category} {product.subtitle && `· ${product.subtitle}`}
          </Typography>

          {/* Product Title */}
          <Typography variant="h2" component="h1" sx={productTitleStyles}>
            {product.name}
          </Typography>

          {/* Rating & Reviews Anchor */}
          <Box sx={reviewsAnchorStyles} onClick={handleScrollToReviews}>
            <RatingStars value={product.rating} />
            <Typography variant="body2" sx={reviewLinkTextStyles}>
              Read reviews ({product.reviewCount})
            </Typography>
          </Box>

          {/* Price Tag with discount */}
          <Box sx={priceTagBoxStyles}>
            <PriceTag
              price={product.price}
              originalPrice={product.originalPrice}
              discountPercent={product.discountPercent}
              showDiscount
              size="large"
            />
          </Box>

          <Typography variant="caption" sx={taxInclusiveStyles}>
            Inclusive of all taxes
          </Typography>

          {/* Description snippet */}
          <Typography variant="body1" sx={descriptionStyles}>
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
          <Box sx={actionsRowStyles}>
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
              sx={addToBagButtonStyles}
            >
              Add to bag · {formatPrice(product.price * quantity)}
            </Button>

            <IconButton
              onClick={handleToggleWishlist}
              aria-label="Wishlist"
              sx={getWishlistButtonStyles(activeInWishlist)}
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
            sx={buyNowButtonStyles}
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
        <Box sx={relatedSectionStyles}>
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

