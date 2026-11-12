'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import { Box, Typography, Button, Grid, Stack } from '@mui/material';
import Link from 'next/link';
import { useAppDispatch } from '@/store/hooks';
import { openSkinQuiz } from '@/features/ui/uiSlice';
import { Hero3DFallback } from './hero3d/Hero3DFallback';

const HeroScene = dynamic(
  () => import('./hero3d/HeroScene').then((mod) => mod.HeroScene),
  {
    ssr: false,
    loading: () => <Hero3DFallback />,
  }
);

export const Hero = React.memo(function Hero() {
  const dispatch = useAppDispatch();

  return (
    <Box
      sx={{
        py: { xs: 4, sm: 6, md: 8 },
      }}
    >
      <Grid container
        spacing={{ xs: 4, md: 6 }}
        alignItems="center">
        {/* Left Column: Headlines & CTAs */}
        <Grid item xs={12} md={6}>
          <Typography
            variant="caption"
            sx={{
              fontWeight: 700,
              letterSpacing: '0.12em',
              color: 'primary.main',
              display: 'block',
              mb: 2,
              fontSize: '0.8125rem',
            }}
          >
            NEW SEASON · SKIN-FIRST MAKEUP
          </Typography>

          <Typography
            variant="h1"
            sx={{
              fontFamily: 'var(--font-fraunces), serif',
              fontSize: { xs: '2.5rem', sm: '3.5rem', md: '4rem' },
              fontWeight: 500,
              lineHeight: 1.12,
              letterSpacing: '-0.025em',
              color: 'text.primary',
              mb: 2.5,
              whiteSpace: 'pre-line',
            }}
          >
            Skin that glows.{'\n'}Colour that stays.
          </Typography>

          <Typography
            variant="body1"
            sx={{
              color: 'text.secondary',
              fontSize: { xs: '1rem', md: '1.125rem' },
              lineHeight: 1.6,
              mb: 4,
              maxWidth: 480,
            }}
          >
            Skincare, makeup and fragrance in one place. Pick a shade, build a
            routine, and get it delivered to your door.
          </Typography>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <Button
              component={Link}
              href="/shop?sort=popularity"
              prefetch={true}
              variant="contained"
              color="primary"
              size="large"
              sx={{
                borderRadius: '999px',
                px: 4,
                py: 1.5,
                fontSize: '1rem',
              }}
            >
              Shop bestsellers
            </Button>

            <Button
              onClick={() => dispatch(openSkinQuiz())}
              variant="outlined"
              color="secondary"
              size="large"
              sx={{
                borderRadius: '999px',
                px: 3.5,
                py: 1.5,
                fontSize: '1rem',
                borderColor: 'text.primary',
                '&:hover': {
                  backgroundColor: 'blushSurface',
                },
              }}
            >
              Take the skin quiz
            </Button>
          </Stack>
        </Grid>

        {/* Right Column: 3D Interactive Hero Scene */}
        <Grid item xs={12} md={6}>
          <HeroScene />
        </Grid>
      </Grid>
    </Box>
  );
});
