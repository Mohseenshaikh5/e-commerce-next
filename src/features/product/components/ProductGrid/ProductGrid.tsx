'use client';

import * as React from 'react';
import { Grid } from '@mui/material';
import { ProductCard } from '../ProductCard';
import { ProductGridProps } from './ProductGrid.types';
import { defaultSpacing } from './ProductGrid.styles';

export const ProductGrid = React.memo(function ProductGrid({
  products,
  columns = { xs: 12, sm: 6, md: 4, lg: 3 },
}: ProductGridProps) {
  return (
    <Grid container spacing={defaultSpacing}>
      {products.map((product) => (
        <Grid
          item
          key={product.id}
          xs={columns.xs}
          sm={columns.sm}
          md={columns.md}
          lg={columns.lg}
        >
          <ProductCard product={product} />
        </Grid>
      ))}
    </Grid>
  );
});

