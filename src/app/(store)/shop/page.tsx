import * as React from 'react';
import { Suspense } from 'react';
import { Loader } from '@/components/common';
import { ShopContent } from '@/features/shop';
import { constructMetadata } from '@/lib/seo';

export const metadata = constructMetadata({
  title: 'Shop All Beauty Essentials',
  description:
    'Discover clean skincare, complexion essentials, and artisanal fragrance from Glow.',
});

export default function ShopPage() {
  return (
    <Suspense fallback={<Loader minHeight="40vh" size={40} />}>
      <ShopContent />
    </Suspense>
  );
}
