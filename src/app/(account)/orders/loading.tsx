'use client';

import React from 'react';
import { OrderListSkeleton, PageContainer } from '@/components/common';
import Skeleton from '@mui/material/Skeleton';

export default function OrdersLoading() {
  return (
    <PageContainer>
      <Skeleton variant="text" width={180} height={40} sx={{ mb: 3 }} />
      <OrderListSkeleton count={3} />
    </PageContainer>
  );
}
