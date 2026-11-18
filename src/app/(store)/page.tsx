import * as React from 'react';
import productsData from '@/data/products.json';
import { Product } from '@/types/product';
import { HomePageView } from '@/features/home';

export default function HomePage() {
  const products = productsData as Product[];
  const bestsellers = products
    .filter((p) => p.isBestseller || p.badge === 'Bestseller')
    .slice(0, 4);

  return <HomePageView bestsellers={bestsellers} />;
}
