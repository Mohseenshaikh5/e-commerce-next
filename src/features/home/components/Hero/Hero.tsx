'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import { Box, Typography, Button, Grid, Stack } from '@mui/material';
import Link from 'next/link';
import { useAppDispatch } from '@/store/hooks';
import { openSkinQuiz } from '@/features/ui/uiSlice';
import { Hero3DFallback } from '../Hero3D/Hero3DFallback';
import { HeroProps } from './Hero.types';
import {
  rootContainerStyles,
  badgeStyles,
  titleStyles,
  descriptionStyles,
  shopBestsellersButtonStyles,
  skinQuizButtonStyles,
} from './Hero.styles';

const HeroScene = dynamic(
  () => import('../Hero3D/HeroScene').then((mod) => mod.HeroScene),
  {
    ssr: false,
    loading: () => <Hero3DFallback />,
  }
);

export const Hero = React.memo(function Hero(_props: HeroProps) {
  const dispatch = useAppDispatch();

  return (
    <Box sx={rootContainerStyles}>
      <Grid
        container
        spacing={{ xs: 4, md: 6 }}
        alignItems="center"
      >
        {/* Left Column: Headlines & CTAs */}
        <Grid item xs={12} md={6}>
          <Typography variant="caption" sx={badgeStyles}>
            NEW SEASON · SKIN-FIRST MAKEUP
          </Typography>

          <Typography variant="h1" sx={titleStyles}>
            Skin that glows.{'\n'}Colour that stays.
          </Typography>

          <Typography variant="body1" sx={descriptionStyles}>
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
              sx={shopBestsellersButtonStyles}
            >
              Shop bestsellers
            </Button>

            <Button
              onClick={() => dispatch(openSkinQuiz())}
              variant="outlined"
              color="secondary"
              size="large"
              sx={skinQuizButtonStyles}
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

