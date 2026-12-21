import * as React from 'react';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { Loader } from '@/components/common';
import { ShopContent } from '@/features/shop';
import { catalogService } from '@/server/modules/catalog';
import { constructMetadata } from '@/lib/seo';

export const revalidate = 60;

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
    <Suspense fallback={<Loader minHeight="40vh" size={40} />}>
      <ShopContent
        initialCategory={cat.name}
        categoryTitle={cat.name}
        categoryDescription={cat.description}
      />
    </Suspense>
  );
}
