'use client';

import * as React from 'react';
import { Box, Typography } from '@mui/material';
import { siteConfig } from '@/config/site';
import { formatPrice } from '@/lib/format';
import { useGetStoreSettingsQuery } from '@/store/api/adminApi';
import { AnnouncementBarProps } from './AnnouncementBar.types';
import { rootStyles, textStyles } from './AnnouncementBar.styles';

export const AnnouncementBar = React.memo(function AnnouncementBar(_props: AnnouncementBarProps) {
  const { data: settings } = useGetStoreSettingsQuery();
  const thresholdFormatted = formatPrice(
    settings?.freeShippingThreshold ?? siteConfig.commerce.freeShippingThreshold
  );
  const announcementText =
    settings?.announcementBarText ||
    `Free shipping above ${thresholdFormatted} · Cash on delivery available · Easy returns`;

  return (
    <Box sx={rootStyles}>
      <Typography variant="caption" sx={textStyles}>
        {announcementText}
      </Typography>
    </Box>
  );
});
