'use client';

import * as React from 'react';
import { Box, Typography } from '@mui/material';
import { siteConfig } from '@/config/site';
import { formatPrice } from '@/lib/format';
import { AnnouncementBarProps } from './AnnouncementBar.types';
import { rootStyles, textStyles } from './AnnouncementBar.styles';

export const AnnouncementBar = React.memo(function AnnouncementBar(_props: AnnouncementBarProps) {
  const thresholdFormatted = formatPrice(siteConfig.commerce.freeShippingThreshold);

  return (
    <Box sx={rootStyles}>
      <Typography variant="caption" sx={textStyles}>
        Free shipping above {thresholdFormatted} · Cash on delivery available · Easy returns
      </Typography>
    </Box>
  );
});

