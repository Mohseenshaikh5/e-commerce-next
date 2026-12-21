'use client';

import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import { OrderDetailSkeleton, PageContainer } from '@/components/common';

export default function CheckoutLoading() {
  return (
    <PageContainer>
      <Box sx={{ mb: 3 }}>
        <Skeleton variant="text" width={200} height={42} sx={{ mb: 1 }} />
        <Skeleton variant="text" width="45%" height={22} />
      </Box>
      <OrderDetailSkeleton />
    </PageContainer>
  );
}
