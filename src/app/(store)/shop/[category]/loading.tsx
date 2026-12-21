'use client';

import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import { PageContainer, ProductGridSkeleton } from '@/components/common';

export default function CategoryShopLoading() {
  return (
    <PageContainer>
      <Box sx={{ mb: 3 }}>
        <Skeleton variant="text" width={180} height={38} sx={{ mb: 1 }} />
        <Skeleton variant="text" width="50%" height={22} />
      </Box>
      <ProductGridSkeleton count={8} />
    </PageContainer>
  );
}
