import * as React from 'react';
import { PageContainer } from '@/components/common/PageContainer';
import { SectionHeader } from '@/components/common/SectionHeader';
import { Hero } from '@/components/home/Hero';
import { TrustStrip } from '@/components/home/TrustStrip';
import { CategoryTiles } from '@/components/home/CategoryTiles';
import { ConcernChips } from '@/components/home/ConcernChips';
import { PromoBanner } from '@/components/home/PromoBanner';
import { NewsletterForm } from '@/components/home/NewsletterForm';
import { ProductGrid } from '@/components/product/ProductGrid';
import productsData from '@/data/products.json';
import { Product } from '@/types/product';
import { Box } from '@mui/material';

export default function HomePage() {
  const products: Product[] = productsData as Product[];
  const bestsellers = products.filter((p) => p.isBestseller || p.badge === 'Bestseller').slice(0, 4);

  return (
    <PageContainer>
      {/* 1. Hero Section */}
      <Hero />

      {/* 2. Trust Strip */}
      <TrustStrip />

      {/* 3. Shop by Category */}
      <CategoryTiles />

      {/* 4. Bestsellers */}
      <Box sx={{ my: { xs: 5, md: 8 } }}>
        <SectionHeader
          title="Bestsellers"
          actionText="Shop all bestsellers"
          actionHref="/shop?sort=popularity"
        />
        <ProductGrid products={bestsellers} columns={{ xs: 12, sm: 6, md: 6, lg: 3 }} />
      </Box>

      {/* 5. Shop by Concern + Skin Quiz card */}
      <ConcernChips />

      {/* 6. Welcome Offer Promo Banner */}
      <PromoBanner />

      {/* 7. Newsletter Subscription */}
      <NewsletterForm />
    </PageContainer>
  );
}

