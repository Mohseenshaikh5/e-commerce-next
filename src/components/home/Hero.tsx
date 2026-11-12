'use client';

import * as React from 'react';
import { Box, Typography, Button, Grid, Stack } from '@mui/material';
import Link from 'next/link';
import { ProductIllustration } from '@/components/common/ProductIllustration';
import { useAppDispatch } from '@/store/hooks';
import { openSkinQuiz } from '@/features/ui/uiSlice';

export const Hero = React.memo(function Hero() {
  const dispatch = useAppDispatch();

  return (
    <Box
      sx={{
        py: { xs: 4, sm: 6, md: 8 },
      }}
    >
      <Grid container spacing={{ xs: 4, md: 6 }} alignItems="center">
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

        {/* Right Column: Hero Visual Illustration Box */}
        <Grid item xs={12} md={6}>
          <Box
            sx={{
              width: '100%',
              aspectRatio: '1 / 0.92',
              backgroundColor: 'blushSurface', // #F3E1DC
              borderRadius: { xs: 5, md: 7 },
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              p: { xs: 3, md: 5 },
              overflow: 'hidden',
            }}
          >
            {/* Soft decorative circular backdrop */}
            <Box
              sx={{
                position: 'absolute',
                width: '78%',
                height: '78%',
                borderRadius: '50%',
                backgroundColor: 'rgba(240, 221, 224, 0.65)',
              }}
            />

            {/* Illustration Cluster: Serum + Lipstick + Cream Jar */}
            <Box
              sx={{
                position: 'relative',
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
                gap: { xs: 1.5, sm: 3 },
                zIndex: 1,
              }}
            >
              {/* Serum Bottle */}
              <ProductIllustration
                type="serum"
                size={140}
                sx={{
                  transform: 'translateY(-10px)',
                  filter: 'drop-shadow(0 14px 24px rgba(42, 30, 30, 0.1))',
                }}
              />

              {/* Lipstick */}
              <ProductIllustration
                type="lipstick"
                size={170}
                color="#B5485D"
                sx={{
                  filter: 'drop-shadow(0 18px 28px rgba(42, 30, 30, 0.15))',
                }}
              />

              {/* Cream Jar */}
              <ProductIllustration
                type="cream"
                size={130}
                sx={{
                  transform: 'translateY(15px)',
                  filter: 'drop-shadow(0 12px 20px rgba(42, 30, 30, 0.1))',
                }}
              />
            </Box>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
});

