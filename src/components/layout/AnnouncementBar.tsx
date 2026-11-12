'use client';

import * as React from 'react';
import { Box, Typography } from '@mui/material';
import { siteConfig } from '@/config/site';
import { formatPrice } from '@/lib/format';

export const AnnouncementBar = React.memo(function AnnouncementBar() {
  const thresholdFormatted = formatPrice(siteConfig.commerce.freeShippingThreshold);

  return (
    <Box
      sx={{
        backgroundColor: 'secondary.main', // #2A1E1E
        color: '#FFFFFF',
        py: 0.75,
        px: 2,
        textAlign: 'center',
        fontSize: { xs: '0.75rem', sm: '0.8125rem' },
        letterSpacing: '0.02em',
      }}
    >
      <Typography
        variant="caption"
        sx={{
          color: 'rgba(255, 255, 255, 0.92)',
          fontWeight: 400,
          display: 'block',
        }}
      >
        Free shipping above {thresholdFormatted} · Cash on delivery available · Easy returns
      </Typography>
    </Box>
  );
});

