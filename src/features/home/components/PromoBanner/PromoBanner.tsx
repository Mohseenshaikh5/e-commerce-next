'use client';

import * as React from 'react';
import { Box, Typography, Button, Card, Tooltip } from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckIcon from '@mui/icons-material/Check';
import Link from 'next/link';
import { siteConfig } from '@/config/site';
import { useGetStoreSettingsQuery } from '@/store/api/adminApi';
import { PromoBannerProps } from './PromoBanner.types';
import { usePromoBanner } from './usePromoBanner';
import {
  bannerCardStyles,
  captionStyles,
  headlineStyles,
  subtextStyles,
  codeBoxStyles,
  codeTextStyles,
  startShoppingButtonStyles,
} from './PromoBanner.styles';

export const PromoBanner = React.memo(function PromoBanner(_props: PromoBannerProps) {
  const { copied, handleCopyCode } = usePromoBanner();
  const { data: settings } = useGetStoreSettingsQuery();
  const discountPercent =
    settings?.welcomeOfferPercent ?? siteConfig.welcomeOffer.discountPercent;
  const headline = `Take ${discountPercent}% off your first order.`;

  return (
    <Card sx={bannerCardStyles}>
      <Box sx={{ maxWidth: 520 }}>
        <Typography variant="caption" sx={captionStyles}>
          {siteConfig.welcomeOffer.badgeText}
        </Typography>

        <Typography variant="h3" sx={headlineStyles}>
          {headline}
        </Typography>

        <Typography variant="body1" sx={subtextStyles}>
          {siteConfig.welcomeOffer.subtext}
        </Typography>
      </Box>

      {/* Code Badge and Start Shopping button */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: { xs: 'flex-start', md: 'center' },
          gap: 2,
        }}
      >
        <Tooltip title={copied ? 'Copied!' : 'Click to copy'} arrow>
          <Box onClick={handleCopyCode} sx={codeBoxStyles}>
            <Typography variant="h6" sx={codeTextStyles}>
              [{siteConfig.welcomeOffer.code}]
            </Typography>
            {copied ? (
              <CheckIcon sx={{ fontSize: 18, color: '#FFFFFF' }} />
            ) : (
              <ContentCopyIcon sx={{ fontSize: 18, color: 'rgba(255,255,255,0.75)' }} />
            )}
          </Box>
        </Tooltip>

        <Button
          component={Link}
          href="/shop"
          prefetch={true}
          variant="contained"
          sx={startShoppingButtonStyles}
        >
          Start shopping
        </Button>
      </Box>
    </Card>
  );
});

