'use client';

import React from 'react';
import { PageContainer, ProductDetailSkeleton } from '@/components/common';

export default function ProductDetailLoading() {
  return (
    <PageContainer>
      <ProductDetailSkeleton />
    </PageContainer>
  );
}
