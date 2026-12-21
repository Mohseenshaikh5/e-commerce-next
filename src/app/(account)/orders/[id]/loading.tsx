'use client';

import Skeleton from '@mui/material/Skeleton';
import { OrderDetailSkeleton, PageContainer } from '@/components/common';

export default function OrderDetailLoading() {
  return (
    <PageContainer>
      <Skeleton variant="text" width={220} height={40} sx={{ mb: 3 }} />
      <OrderDetailSkeleton />
    </PageContainer>
  );
}
