'use client';

import * as React from 'react';
import { Box, Typography, Chip, BoxProps } from '@mui/material';
import { formatPrice } from '@/lib/format';

interface PriceTagProps extends BoxProps {
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  showDiscount?: boolean;
  size?: 'small' | 'medium' | 'large';
}

export function PriceTag({
  price,
  originalPrice,
  discountPercent,
  showDiscount = false,
  size = 'medium',
  sx,
  ...props
}: PriceTagProps) {
  const calculatedDiscount =
    discountPercent ||
    (originalPrice && originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0);

  const priceSizes = {
    small: { price: '0.9375rem', orig: '0.8125rem' },
    medium: { price: '1.0625rem', orig: '0.875rem' },
    large: { price: '1.5rem', orig: '1.125rem' },
  };

  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'baseline',
        gap: 1,
        ...sx,
      }}
      {...props}
    >
      <Typography
        component="span"
        sx={{
          fontWeight: 700,
          color: 'text.primary',
          fontSize: priceSizes[size].price,
        }}
      >
        {formatPrice(price)}
      </Typography>

      {originalPrice && originalPrice > price && (
        <Typography
          component="span"
          sx={{
            textDecoration: 'line-through',
            color: 'text.secondary',
            fontSize: priceSizes[size].orig,
            opacity: 0.75,
          }}
        >
          {formatPrice(originalPrice)}
        </Typography>
      )}

      {showDiscount && calculatedDiscount > 0 && (
        <Chip
          label={`${calculatedDiscount}% off`}
          size="small"
          sx={{
            height: 22,
            fontSize: '0.75rem',
            fontWeight: 600,
            backgroundColor: 'rgba(76, 102, 87, 0.12)',
            color: 'success.main',
            borderRadius: '999px',
          }}
        />
      )}
    </Box>
  );
}

