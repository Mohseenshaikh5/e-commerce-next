import * as React from 'react';
import { Suspense } from 'react';
import { Box, CircularProgress } from '@mui/material';
import { ShopContent } from '@/features/shop';
import { constructMetadata } from '@/lib/seo';

export const metadata = constructMetadata({
  title: 'Shop All Beauty Essentials',
  description:
    'Discover clean skincare, complexion essentials, and artisanal fragrance from Glow.',
});

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 12 }}>
          <CircularProgress size={40} color="primary" />
        </Box>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
