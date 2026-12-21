import * as React from 'react';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { Box, CircularProgress } from '@mui/material';
import { ShopContent } from '@/features/shop';
import { catalogService } from '@/server/modules/catalog';
import { constructMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

interface CategoryPageProps {
  params: {
    category: string;
  };
}

export async function generateMetadata({ params }: CategoryPageProps) {
  const cat = await catalogService.getCategoryBySlug(params.category);
  if (!cat) return constructMetadata({ title: 'Category' });

  return constructMetadata({
    title: cat.name,
    description: cat.description,
  });
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const cat = await catalogService.getCategoryBySlug(params.category);

  if (!cat) {
    notFound();
  }

  return (
    <Suspense
      fallback={
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 12 }}>
          <CircularProgress size={40} color="primary" />
        </Box>
      }
    >
      <ShopContent
        initialCategory={cat.name}
        categoryTitle={cat.name}
        categoryDescription={cat.description}
      />
    </Suspense>
  );
}
