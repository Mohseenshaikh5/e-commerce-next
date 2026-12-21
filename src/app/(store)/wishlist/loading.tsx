'use client';

import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import { PageContainer, ProductGridSkeleton } from '@/components/common';

export default function WishlistLoading() {
  return (
    <PageContainer>
      <Box sx={{ mb: 3 }}>
        <Skeleton variant="text" width={180} height={40} sx={{ mb: 1 }} />
        <Skeleton variant="text" width="45%" height={22} />
      </Box>
      <ProductGridSkeleton count={4} columns={{ xs: 6, sm: 6, md: 4, lg: 3 }} />
    </PageContainer>
  );
}
