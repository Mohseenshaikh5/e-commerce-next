'use client';

import * as React from 'react';
import {
  Card,
  CardContent,
  Box,
  Typography,
  IconButton,
  Button,
  Chip,
} from '@mui/material';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import Link from 'next/link';
import { PriceTag } from '@/components/common/PriceTag';
import { SafeImage } from '@/components/common/SafeImage';
import { getOptimizedCloudinaryUrl } from '@/lib/cloudinaryUrl';
import { ProductCardProps } from './ProductCard.types';
import { useProductCard } from './useProductCard';
import {
  cardStyles,
  mediaBoxStyles,
  badgeChipStyles,
  getWishlistButtonStyles,
  imageOuterStyles,
  imageInnerHoverStyles,
  cardContentStyles,
  detailsBoxStyles,
  productTitleStyles,
  productSubtitleStyles,
  addToBagButtonStyles,
} from './ProductCard.styles';

export const ProductCard = React.memo(function ProductCard({ product }: ProductCardProps) {
  const {
    added,
    activeInWishlist,
    handleAddBag,
    handleToggleWishlist,
  } = useProductCard(product);

  return (
    <Card sx={cardStyles}>
      {/* Visual illustration top box */}
      <Box
        component={Link}
        href={`/product/${product.slug}`}
        prefetch={true}
        sx={mediaBoxStyles}
      >
        {/* Badge (Bestseller, New, Sale) */}
        {product.badge && (
          <Chip
            label={product.badge}
            size="small"
            sx={badgeChipStyles}
          />
        )}

        {/* Wishlist toggle */}
        <IconButton
          onClick={handleToggleWishlist}
          aria-label="Add to wishlist"
          sx={getWishlistButtonStyles(activeInWishlist)}
        >
          {activeInWishlist ? (
            <FavoriteIcon sx={{ fontSize: 18 }} />
          ) : (
            <FavoriteBorderIcon sx={{ fontSize: 18 }} />
          )}
        </IconButton>

        {/* Product Visual (SafeImage with fallback illustration) */}
        <Box sx={imageOuterStyles}>
          <Box sx={imageInnerHoverStyles}>
            <SafeImage
              src={getOptimizedCloudinaryUrl(product.image, 400)}
              alt={product.name}
              fill
              sizes="(max-width: 600px) 50vw, (max-width: 960px) 33vw, 25vw"
              priority={Boolean(product.isBestseller)}
              fallbackType={product.illustrationType}
              fallbackSize={110}
              fallbackColor={product.shades?.[0]?.hex}
              style={{
                objectFit: 'contain',
                objectPosition: 'center',
              }}
            />
          </Box>
        </Box>
      </Box>

      {/* Card Content & Details */}
      <CardContent sx={cardContentStyles}>
        <Box sx={detailsBoxStyles}>
          <Link
            href={`/product/${product.slug}`}
            prefetch={true}
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            <Typography variant="h6" sx={productTitleStyles}>
              {product.name}
            </Typography>
          </Link>

          <Typography variant="body2" sx={productSubtitleStyles}>
            {product.subtitle}
          </Typography>

          <PriceTag
            price={product.price}
            originalPrice={product.originalPrice}
            discountPercent={product.discountPercent}
          />
        </Box>

        {/* Add to bag button */}
        <Button
          onClick={handleAddBag}
          variant="outlined"
          color="secondary"
          fullWidth
          sx={addToBagButtonStyles}
        >
          {added ? 'Added to bag ✓' : 'Add to bag'}
        </Button>
      </CardContent>
    </Card>
  );
});

