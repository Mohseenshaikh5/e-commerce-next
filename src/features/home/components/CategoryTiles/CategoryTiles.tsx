'use client';

import * as React from 'react';
import { Box, Grid, Typography, Card } from '@mui/material';
import Link from 'next/link';
import { ProductIllustration } from '@/components/common/ProductIllustration';
import { SectionHeader } from '@/components/common/SectionHeader';
import { CategoryTilesProps } from './CategoryTiles.types';
import { CATEGORY_TILES } from './CategoryTiles.constants';
import {
  containerStyles,
  getTileCardStyles,
  titleStyles,
  illustrationWrapperStyles,
} from './CategoryTiles.styles';

export const CategoryTiles = React.memo(function CategoryTiles(_props: CategoryTilesProps) {
  return (
    <Box sx={containerStyles}>
      <SectionHeader
        title="Shop by category"
        actionText="View all"
        actionHref="/shop"
      />

      <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }}>
        {CATEGORY_TILES.map((cat) => (
          <Grid item xs={6} sm={4} md={2} key={cat.slug}>
            <Card
              component={Link}
              href={`/shop/${cat.slug}`}
              prefetch={true}
              sx={getTileCardStyles(cat.tintBg)}
            >
              <Typography variant="h6" sx={titleStyles}>
                {cat.name}
              </Typography>

              <Box sx={illustrationWrapperStyles}>
                <ProductIllustration
                  type={cat.illustrationType}
                  size={90}
                />
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
});

