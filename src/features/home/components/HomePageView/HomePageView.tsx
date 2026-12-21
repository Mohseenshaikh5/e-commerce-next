'use client';

import * as React from 'react';
import { Box } from '@mui/material';
import { EmptyState } from '@/components/common/EmptyState';
import { PageContainer } from '@/components/common/PageContainer';
import { SectionHeader } from '@/components/common/SectionHeader';
import { ProductGrid } from '@/features/product/components/ProductGrid';
import { HeroBanner } from '../HeroBanner';
import { TrustStrip } from '../TrustStrip';
import { CategoryTiles } from '../CategoryTiles';
import { ConcernChips } from '../ConcernChips';
import { PromoBanner } from '../PromoBanner';
import { NewsletterForm } from '../NewsletterForm';
import { HomePageViewProps } from './HomePageView.types';
import { bestsellersSectionStyles } from './HomePageView.styles';

export const HomePageView = React.memo(function HomePageView({
  bestsellers,
  banners,
}: HomePageViewProps) {
  return (
    <PageContainer>
      {/* 1. Dynamic 3D Flip-Card Hero Banner */}
      <HeroBanner initialBanners={banners} />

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
        {bestsellers.length > 0 ? (
          <ProductGrid
            products={bestsellers}
            columns={{ xs: 6, sm: 6, md: 4, lg: 3 }}
          />
        ) : (
          <EmptyState
            title="No bestsellers available right now"
            description="Browse the full catalogue to discover skincare and beauty essentials."
            actionText="Browse shop"
            actionHref="/shop"
          />
        )}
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

