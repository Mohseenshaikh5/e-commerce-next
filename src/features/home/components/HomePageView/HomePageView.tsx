'use client';

import * as React from 'react';
import { Box } from '@mui/material';
import { PageContainer } from '@/components/common/PageContainer';
import { SectionHeader } from '@/components/common/SectionHeader';
import { ProductGrid } from '@/features/product/components/ProductGrid';
import { Hero } from '../Hero';
import { TrustStrip } from '../TrustStrip';
import { CategoryTiles } from '../CategoryTiles';
import { ConcernChips } from '../ConcernChips';
import { PromoBanner } from '../PromoBanner';
import { NewsletterForm } from '../NewsletterForm';
import { HomePageViewProps } from './HomePageView.types';
import { bestsellersSectionStyles } from './HomePageView.styles';

export const HomePageView = React.memo(function HomePageView({
  bestsellers,
}: HomePageViewProps) {
  return (
    <PageContainer>
      {/* 1. Hero Section */}
      <Hero />

      {/* 2. Trust Strip */}
      <TrustStrip />

      {/* 3. Shop by Category */}
      <CategoryTiles />

      {/* 4. Bestsellers */}
      <Box sx={bestsellersSectionStyles}>
        <SectionHeader
          title="Bestsellers"
          actionText="Shop all bestsellers"
          actionHref="/shop?sort=popularity"
        />
        <ProductGrid
          products={bestsellers}
          columns={{ xs: 12, sm: 6, md: 6, lg: 3 }}
        />
      </Box>

      {/* 5. Shop by Concern + Skin Quiz card */}
      <ConcernChips />

      {/* 6. Promotional Banner (GLOW20) */}
      <PromoBanner />

      {/* 7. Newsletter Subscription */}
      <NewsletterForm />
    </PageContainer>
  );
});

