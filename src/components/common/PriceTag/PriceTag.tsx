'use client';

import * as React from 'react';
import { Box, Typography, Chip } from '@mui/material';
import { formatPrice } from '@/lib/format';
import { PriceTagProps } from './PriceTag.types';
import * as styles from './PriceTag.styles';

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

  const currentSizeConfig = styles.priceSizes[size];

  return (
    <Box
      sx={[
        styles.containerSx,
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...props}
    >
      <Typography
        component="span"
        sx={styles.currentPriceSx(currentSizeConfig.price)}
      >
        {formatPrice(price)}
      </Typography>

      {originalPrice && originalPrice > price && (
        <Typography
          component="span"
          sx={styles.originalPriceSx(currentSizeConfig.orig)}
        >
          {formatPrice(originalPrice)}
        </Typography>
      )}

      {showDiscount && calculatedDiscount > 0 && (
        <Chip
          label={`${calculatedDiscount}% off`}
          size="small"
          sx={styles.discountChipSx}
        />
      )}
    </Box>
  );
}
