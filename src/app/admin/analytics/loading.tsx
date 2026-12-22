'use client';

import React from 'react';
import Box from '@mui/material/Box';
import { DashboardSkeleton } from '@/components/common';

export default function AdminAnalyticsLoading() {
  return (
    <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
      <DashboardSkeleton />
    </Box>
  );
}
