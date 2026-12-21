'use client';

import React from 'react';
import { PageContainer, ProductGridSkeleton } from '@/components/common';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';

export default function ShopLoading() {
  return (
    <PageContainer>
      <Box sx={{ mb: 3 }}>
        <Skeleton variant="text" width={160} height={36} sx={{ mb: 1 }} />
        <Skeleton variant="text" width="55%" height={22} />
      </Box>
      <ProductGridSkeleton count={8} />
    </PageContainer>
  );
}
