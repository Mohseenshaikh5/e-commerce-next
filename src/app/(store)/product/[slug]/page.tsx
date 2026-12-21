import * as React from 'react';
import { notFound } from 'next/navigation';
import { ProductDetailView } from '@/features/product';
import { catalogService } from '@/server/modules/catalog';
import { reviewsService } from '@/server/modules/reviews';
import { constructMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

interface ProductPageProps {
  params: {
    slug: string;
  };
}

export async function generateMetadata({ params }: ProductPageProps) {
  try {
    const product = await catalogService.getProductBySlug(params.slug);
    return constructMetadata({
      title: product.name,
      description: product.description,
    });
  } catch {
    return constructMetadata({ title: 'Product' });
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  let product;
  try {
    product = await catalogService.getProductBySlug(params.slug);
  } catch {
    notFound();
  }

  const [relatedProducts, reviews] = await Promise.all([
    catalogService.getRelatedProducts(product.id, 4),
    reviewsService.listReviews({ productId: product.id }),
  ]);

  return (
    <ProductDetailView
      product={product}
      relatedProducts={relatedProducts}
      initialReviews={reviews}
    />
  );
}
