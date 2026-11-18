'use client';

import * as React from 'react';
import { Grid } from '@mui/material';
import { ProductCard } from '@/features/product';
import { WishlistGridProps } from './WishlistGrid.types';
import { gridSpacing } from './WishlistGrid.styles';

export const WishlistGrid = React.memo(function WishlistGrid({
  items,
  sx,
}: WishlistGridProps) {
  return (
    <Grid
      container
      spacing={gridSpacing}
      sx={Array.isArray(sx) ? sx : [sx]}
    >
      {items.map((product) => (
        <Grid item key={product.id} xs={12} sm={6} md={4} lg={3}>
          <ProductCard product={product} />
        </Grid>
      ))}
    </Grid>
  );
});

