'use client';

import * as React from 'react';
import Link from 'next/link';
import { Box, Button, Grid, Stack, Typography } from '@mui/material';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { SafeImage } from '@/components/common/SafeImage';
import type { FlipCardProps } from './HeroBanner.types';
import {
  backFaceStyles,
  badgeStyles,
  flipPerspectiveStyles,
  getFlipInnerStyles,
  getFrontFaceStyles,
  mediaFrameStyles,
  subtitleStyles,
  titleStyles,
} from './HeroBanner.styles';

export const FlipCard = React.memo(function FlipCard({
  banner,
  isFlipped,
  onToggleFlip,
  onOpenSkinQuiz,
  priority = false,
}: FlipCardProps) {
  return (
    <Box sx={flipPerspectiveStyles}>
      <Box sx={getFlipInnerStyles(isFlipped)}>
        {/* FRONT FACE */}
        <Box sx={getFrontFaceStyles(banner.gradientTheme)}>
          <Grid container spacing={{ xs: 2.5, md: 4 }} alignItems="center">
            <Grid item xs={12} md={6.5}>
              {banner.badgeText && (
                <Typography variant="caption" sx={badgeStyles(banner.gradientTheme)}>
                  {banner.badgeText}
                </Typography>
              )}

              <Typography variant="h1" sx={titleStyles}>
                {banner.title}
              </Typography>

              <Typography variant="body1" sx={subtitleStyles}>
                {banner.subtitle}
              </Typography>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                alignItems={{ xs: 'stretch', sm: 'center' }}
              >
                <Button
                  component={Link}
                  href={banner.ctaUrl || '/shop'}
                  prefetch={true}
                  variant="contained"
                  color="primary"
                  size="large"
                  endIcon={<ArrowForwardIcon />}
                  sx={{ borderRadius: '999px', px: 3.5, minHeight: 48, fontWeight: 600 }}
                >
                  {banner.ctaText || 'Shop Now'}
                </Button>

                <Button
                  onClick={onToggleFlip}
                  variant="outlined"
                  color="secondary"
                  size="large"
                  startIcon={<AutorenewIcon />}
                  sx={{
                    borderRadius: '999px',
                    px: 3,
                    minHeight: 48,
                    borderColor: 'rgba(42,30,30,0.28)',
                    backgroundColor: 'rgba(255,255,255,0.65)',
                    '&:hover': { backgroundColor: '#FFFFFF' },
                  }}
                >
                  Formula Highlights
                </Button>
              </Stack>
            </Grid>

            <Grid item xs={12} md={5.5}>
              <Box sx={mediaFrameStyles(banner.gradientTheme)}>
                <SafeImage
                  src={banner.imageUrl}
                  alt={banner.title}
                  fill
                  priority={priority}
                  sizes="(max-width: 900px) 90vw, 45vw"
                  fallbackType="serum"
                  fallbackSize={180}
                  style={{
                    objectFit: 'contain',
                    filter: 'drop-shadow(0 20px 30px rgba(42, 30, 30, 0.16))',
                  }}
                />
              </Box>
            </Grid>
          </Grid>
        </Box>

        {/* BACK FACE */}
        <Box sx={backFaceStyles}>
          <Grid container spacing={{ xs: 2.5, md: 4 }} alignItems="center">
            <Grid item xs={12} md={7.5}>
              <Typography
                variant="caption"
                sx={{
                  display: 'inline-block',
                  px: 1.5,
                  py: 0.6,
                  borderRadius: '999px',
                  backgroundColor: 'rgba(255,255,255,0.14)',
                  color: '#FCE8EC',
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  mb: 2,
                }}
              >
                BEHIND THE FORMULA
              </Typography>

              <Typography
                variant="h2"
                sx={{
                  fontFamily: 'var(--font-fraunces), serif',
                  fontSize: { xs: '1.625rem', sm: '2.25rem', md: '2.75rem' },
                  fontWeight: 500,
                  lineHeight: 1.18,
                  color: '#FFFFFF',
                  mb: 2,
                }}
              >
                {banner.backTitle || banner.title}
              </Typography>

              <Typography
                variant="body1"
                sx={{
                  color: 'rgba(255,255,255,0.84)',
                  fontSize: { xs: '0.9375rem', sm: '1.0625rem' },
                  lineHeight: 1.65,
                  mb: 3.5,
                  maxWidth: 540,
                }}
              >
                {banner.backDescription || banner.subtitle}
              </Typography>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                alignItems={{ xs: 'stretch', sm: 'center' }}
              >
                <Button
                  component={Link}
                  href={banner.ctaUrl || '/shop'}
                  variant="contained"
                  color="primary"
                  size="large"
                  endIcon={<ArrowForwardIcon />}
                  sx={{ borderRadius: '999px', px: 3.5, minHeight: 48, fontWeight: 600 }}
                >
                  {banner.ctaText || 'Shop Now'}
                </Button>

                <Button
                  onClick={onOpenSkinQuiz}
                  variant="outlined"
                  size="large"
                  sx={{
                    borderRadius: '999px',
                    px: 3,
                    minHeight: 48,
                    color: '#FFFFFF',
                    borderColor: 'rgba(255,255,255,0.4)',
                    '&:hover': {
                      borderColor: '#FFFFFF',
                      backgroundColor: 'rgba(255,255,255,0.08)',
                    },
                  }}
                >
                  Take Skin Quiz
                </Button>

                <Button
                  onClick={onToggleFlip}
                  startIcon={<AutorenewIcon />}
                  sx={{
                    color: '#FCE8EC',
                    minHeight: 44,
                    px: 2,
                  }}
                >
                  Back
                </Button>
              </Stack>
            </Grid>

            <Grid
              item
              xs={12}
              md={4.5}
              sx={{ display: { xs: 'none', md: 'flex' }, justifyContent: 'center' }}
            >
              <Box
                sx={{
                  position: 'relative',
                  width: 280,
                  height: 280,
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.07)',
                  border: '1px solid rgba(255,255,255,0.14)',
                  p: 3,
                }}
              >
                <SafeImage
                  src={banner.imageUrl}
                  alt={banner.title}
                  fill
                  sizes="280px"
                  fallbackType="serum"
                  fallbackSize={160}
                  style={{ objectFit: 'contain' }}
                />
              </Box>
            </Grid>
          </Grid>
        </Box>
      </Box>
    </Box>
  );
});
