'use client';

import React from 'react';
import { PageContainer, ProfileSkeleton } from '@/components/common';
import Skeleton from '@mui/material/Skeleton';

export default function AccountLoading() {
  return (
    <PageContainer>
      <Skeleton variant="text" width={200} height={40} sx={{ mb: 3 }} />
      <ProfileSkeleton />
    </PageContainer>
  );
}
