'use client';

import * as React from 'react';
import { Box, Typography, Button } from '@mui/material';
import Link from 'next/link';
import Image from 'next/image';
import { formatPrice } from '@/lib/format';
import { QuantityStepper } from '@/components/common/QuantityStepper';
import { ProductIllustration } from '@/components/common/ProductIllustration';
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
        {item.image ? (
          <Box sx={thumbnailImageWrapperSx}>
            <Image
              src={item.image}
              alt={item.name}
              fill
              sizes="80px"
              style={{ objectFit: 'contain' }}
            />
          </Box>
        ) : (
          <ProductIllustration
            type={item.illustrationType}
            size={compact ? 44 : 54}
            color={item.shade?.hex}
          />
        )}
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

