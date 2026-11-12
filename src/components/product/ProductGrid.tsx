'use client';

import * as React from 'react';
import { Grid, Box } from '@mui/material';
import { Product } from '@/types/product';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  products: Product[];
  columns?: { xs: number; sm: number; md: number; lg: number };
}

export const ProductGrid = React.memo(function ProductGrid({
  products,
  columns = { xs: 12, sm: 6, md: 4, lg: 3 },
}: ProductGridProps) {
  return (
    <Grid container spacing={{ xs: 2.5, sm: 3, md: 3.5 }}>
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

