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
import Image from 'next/image';
import { Product } from '@/types/product';
import { PriceTag } from '@/components/common/PriceTag';
import { ProductIllustration } from '@/components/common/ProductIllustration';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addToCart } from '@/features/cart/cartSlice';
import {
  toggleWishlist,
  selectIsInWishlist,
} from '@/features/wishlist/wishlistSlice';
import { showNotification } from '@/features/ui/uiSlice';

interface ProductCardProps {
  product: Product;
}

export const ProductCard = React.memo(function ProductCard({ product }: ProductCardProps) {
  const dispatch = useAppDispatch();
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
    dispatch(toggleWishlist(product));
    dispatch(
      showNotification({
        message: isInWishlist
          ? `Removed from wishlist`
          : `Added to wishlist`,
        severity: 'info',
      })
    );
  };

  return (
    <Card
      sx={{
        borderRadius: '24px',
        border: '1px solid',
        borderColor: 'divider',
        backgroundColor: '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: '0 12px 30px rgba(42, 30, 30, 0.08)',
        },
      }}
    >
      {/* Visual illustration top box */}
      <Box
        component={Link}
        href={`/product/${product.slug}`}
        prefetch={true}
        sx={{
          position: 'relative',
          backgroundColor: product.tintBg || '#F3E1DC',
          height: 240,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: 2,
          overflow: 'hidden',
          textDecoration: 'none',
        }}
      >
        {/* Badge (Bestseller, New, Sale) */}
        {product.badge && (
          <Chip
            label={product.badge}
            size="small"
            sx={{
              position: 'absolute',
              top: 14,
              left: 14,
              zIndex: 2,
              backgroundColor: '#FFFFFF',
              color: 'text.primary',
              fontWeight: 600,
              fontSize: '0.75rem',
              height: 26,
              borderRadius: '999px',
              boxShadow: '0 2px 8px rgba(42, 30, 30, 0.08)',
            }}
          />
        )}

        {/* Wishlist toggle */}
        <IconButton
          onClick={handleToggleWishlist}
          aria-label="Add to wishlist"
          sx={{
            position: 'absolute',
            top: 10,
            right: 10,
            zIndex: 2,
            backgroundColor: '#FFFFFF',
            minWidth: 36,
            minHeight: 36,
            boxShadow: '0 2px 8px rgba(42, 30, 30, 0.08)',
            color: activeInWishlist ? 'primary.main' : 'text.primary',
            '&:hover': {
              backgroundColor: '#FFFFFF',
              color: 'primary.main',
            },
          }}
        >
          {activeInWishlist ? (
            <FavoriteIcon sx={{ fontSize: 18 }} />
          ) : (
            <FavoriteBorderIcon sx={{ fontSize: 18 }} />
          )}
        </IconButton>

        {/* Product Visual (Image or Illustration) */}
        {product.image ? (
          <Box
            sx={{
              position: 'relative',
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              p: 1.5,
            }}
          >
            <Box
              sx={{
                position: 'relative',
                width: '100%',
                height: '100%',
                filter: 'drop-shadow(0 10px 18px rgba(42, 30, 30, 0.08))',
                transition: 'transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
                '&:hover': {
                  transform: 'scale(1.06)',
                },
              }}
            >
              <Image
                src={product.image}
                alt={product.name}
                fill
                sizes="(max-width: 600px) 100vw, (max-width: 960px) 50vw, 25vw"
                style={{
                  objectFit: 'contain',
                  objectPosition: 'center',
                }}
                priority={Boolean(product.isBestseller)}
              />
            </Box>
          </Box>
        ) : (
          <ProductIllustration
            type={product.illustrationType}
            size={130}
            color={product.shades?.[0]?.hex}
          />
        )}
      </Box>

      {/* Card Content & Details */}
      <CardContent
        sx={{
          p: 2.5,
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <Box sx={{ mb: 2 }}>
          <Link
            href={`/product/${product.slug}`}
            prefetch={true}
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            <Typography
              variant="h6"
              sx={{
                fontWeight: 600,
                fontSize: '1rem',
                lineHeight: 1.35,
                mb: 0.5,
                '&:hover': { color: 'primary.main' },
              }}
            >
              {product.name}
            </Typography>
          </Link>

          <Typography
            variant="body2"
            sx={{
              color: 'text.secondary',
              fontSize: '0.8125rem',
              mb: 1.25,
            }}
          >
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
          sx={{
            borderRadius: '999px',
            borderColor: 'divider',
            color: 'text.primary',
            fontWeight: 600,
            py: 1,
            '&:hover': {
              borderColor: 'text.primary',
              backgroundColor: 'blushSurface',
            },
          }}
        >
          {added ? 'Added to bag ✓' : 'Add to bag'}
        </Button>
      </CardContent>
    </Card>
  );
});

