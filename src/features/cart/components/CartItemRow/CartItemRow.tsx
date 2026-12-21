'use client';

import * as React from 'react';
import { Box, Typography, Button } from '@mui/material';
import Link from 'next/link';
import { formatPrice } from '@/lib/format';
import { QuantityStepper } from '@/components/common/QuantityStepper';
import { SafeImage } from '@/components/common/SafeImage';
import { CartItemRowProps } from './CartItemRow.types';
import {
  getRowContainerSx,
  getThumbnailSx,
  thumbnailImageWrapperSx,
  detailsBoxSx,
  getNameTextSx,
  secondaryTextSx,
  removeButtonSx,
  stepperColumnSx,
  getPriceTextSx,
} from './CartItemRow.styles';

export const CartItemRow = React.memo(function CartItemRow({
  item,
  onUpdateQuantity,
  onRemove,
  compact = false,
}: CartItemRowProps) {
  return (
    <Box sx={getRowContainerSx(compact)}>
      {/* Product Tinted Thumbnail */}
      <Box
        component={Link}
        href={`/product/${item.slug}`}
        sx={getThumbnailSx(item.tintBg, compact)}
      >
        <Box sx={thumbnailImageWrapperSx}>
          <SafeImage
            src={item.image}
            alt={item.name}
            fill
            sizes="80px"
            fallbackType={item.illustrationType}
            fallbackSize={compact ? 44 : 54}
            fallbackColor={item.shade?.hex}
            style={{ objectFit: 'contain' }}
          />
        </Box>
      </Box>

      {/* Product Details */}
      <Box sx={detailsBoxSx}>
        <Link
          href={`/product/${item.slug}`}
          style={{ textDecoration: 'none', color: 'inherit' }}
        >
          <Typography variant="body1" sx={getNameTextSx(compact)}>
            {item.name}
          </Typography>
        </Link>

        {item.shade && (
          <Typography variant="caption" sx={secondaryTextSx}>
            Shade: {item.shade.name}
          </Typography>
        )}

        {item.subtitle && !item.shade && (
          <Typography variant="caption" sx={secondaryTextSx}>
            {item.subtitle}
          </Typography>
        )}

        <Button
          onClick={() => onRemove(item.id)}
          sx={removeButtonSx}
        >
          Remove
        </Button>
      </Box>

      {/* Quantity Stepper */}
      <Box sx={stepperColumnSx}>
        <QuantityStepper
          value={item.quantity}
          onChange={(newQty) => onUpdateQuantity(item.id, newQty)}
          size="small"
        />

        <Typography variant="body2" sx={getPriceTextSx(compact)}>
          {formatPrice(item.price * item.quantity)}
        </Typography>
      </Box>
    </Box>
  );
});

