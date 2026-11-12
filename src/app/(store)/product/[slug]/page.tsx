import * as React from 'react';
import { notFound } from 'next/navigation';
import { ProductDetailClient } from './ProductDetailClient';
import productsData from '@/data/products.json';
import reviewsData from '@/data/reviews.json';
import { Product } from '@/types/product';
import { Review } from '@/types/user';
import { constructMetadata } from '@/lib/seo';

interface ProductPageProps {
  params: {
    slug: string;
  };
}

export function generateStaticParams() {
  return (productsData as Product[]).map((product) => ({
    slug: product.slug,
  }));
}

export function generateMetadata({ params }: ProductPageProps) {
  const products: Product[] = productsData as Product[];
  const product = products.find(
    (p) => p.slug === params.slug || p.id === params.slug
  );

  if (!product) return constructMetadata({ title: 'Product' });

  return constructMetadata({
    title: product.name,
    description: product.description,
  });
}

export default function ProductPage({ params }: ProductPageProps) {
  const products: Product[] = productsData as Product[];
  const product = products.find(
    (p) => p.slug === params.slug || p.id === params.slug
  );

  if (!product) {
    notFound();
  }

  // Related products from same category or complementary
  const relatedProducts = products
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  // Reviews for this product
  const reviews: Review[] = (reviewsData as Review[]).filter(
    (r) => r.productId === product.id
  );

  return (
    <ProductDetailClient
      product={product}
      relatedProducts={relatedProducts}
      initialReviews={reviews}
    />
  );
}

