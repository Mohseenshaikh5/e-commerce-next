'use client';

import * as React from 'react';
import { Box, Typography, Button } from '@mui/material';
import Link from 'next/link';
import Image from 'next/image';
import { CartItem } from '@/types/cart';
import { formatPrice } from '@/lib/format';
import { QuantityStepper } from '@/components/common/QuantityStepper';
import { ProductIllustration } from '@/components/common/ProductIllustration';

interface CartItemRowProps {
  item: CartItem;
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
  compact?: boolean;
}

export function CartItemRow({
  item,
  onUpdateQuantity,
  onRemove,
  compact = false,
}: CartItemRowProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: { xs: 1.5, sm: 2 },
        py: compact ? 1.5 : 2,
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      {/* Product Tinted Thumbnail */}
      <Box
        component={Link}
        href={`/product/${item.slug}`}
        sx={{
          width: compact ? 64 : 76,
          height: compact ? 64 : 76,
          borderRadius: 3,
          backgroundColor: item.tintBg || 'blushSurface',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          textDecoration: 'none',
          position: 'relative',
          overflow: 'hidden',
          p: 0.5,
        }}
      >
        {item.image ? (
          <Box sx={{ position: 'relative', width: '85%', height: '85%' }}>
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
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Link
          href={`/product/${item.slug}`}
          style={{ textDecoration: 'none', color: 'inherit' }}
        >
          <Typography
            variant="body1"
            sx={{
              fontWeight: 600,
              fontSize: compact ? '0.875rem' : '0.9375rem',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              '&:hover': { color: 'primary.main' },
            }}
          >
            {item.name}
          </Typography>
        </Link>

        {item.shade && (
          <Typography
            variant="caption"
            sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}
          >
            Shade: {item.shade.name}
          </Typography>
        )}

        {item.subtitle && !item.shade && (
          <Typography
            variant="caption"
            sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}
          >
            {item.subtitle}
          </Typography>
        )}

        <Button
          onClick={() => onRemove(item.id)}
          sx={{
            p: 0,
            minHeight: 'auto',
            minWidth: 'auto',
            color: 'text.secondary',
            fontSize: '0.75rem',
            textDecoration: 'underline',
            mt: 0.5,
            '&:hover': {
              backgroundColor: 'transparent',
              color: 'error.main',
            },
          }}
        >
          Remove
        </Button>
      </Box>

      {/* Quantity Stepper */}
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 1 }}>
        <QuantityStepper
          value={item.quantity}
          onChange={(newQty) => onUpdateQuantity(item.id, newQty)}
          size="small"
        />

        <Typography
          variant="body2"
          sx={{
            fontWeight: 700,
            fontSize: compact ? '0.875rem' : '1rem',
            color: 'text.primary',
          }}
        >
          {formatPrice(item.price * item.quantity)}
        </Typography>
      </Box>
    </Box>
  );
}

