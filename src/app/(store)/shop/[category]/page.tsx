import * as React from 'react';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { ShopContent } from '../ShopContent';
import categoriesData from '@/data/categories.json';
import { Box, CircularProgress } from '@mui/material';
import { constructMetadata } from '@/lib/seo';

interface CategoryPageProps {
  params: {
    category: string;
  };
}

export function generateStaticParams() {
  return categoriesData.map((cat) => ({
    category: cat.slug,
  }));
}

export function generateMetadata({ params }: CategoryPageProps) {
  const cat = categoriesData.find((c) => c.slug === params.category);
  if (!cat) return constructMetadata({ title: 'Category' });

  return constructMetadata({
    title: cat.name,
    description: cat.description,
  });
}

export default function CategoryPage({ params }: CategoryPageProps) {
  const cat = categoriesData.find((c) => c.slug === params.category);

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

