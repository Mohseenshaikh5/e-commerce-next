'use client';

import * as React from 'react';
import { Box, Typography, Chip, Grid, Card, CardContent, Button } from '@mui/material';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { siteConfig } from '@/config/site';
import { useAppDispatch } from '@/store/hooks';
import { openSkinQuiz } from '@/features/ui/uiSlice';

export const ConcernChips = React.memo(function ConcernChips() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const handleConcernClick = (concern: string) => {
    router.push(`/shop?concerns=${encodeURIComponent(concern)}`);
  };

  return (
    <Box sx={{ my: { xs: 6, md: 9 } }}>
      <Grid container spacing={{ xs: 4, md: 5 }} alignItems="stretch">
        {/* Left: Shop by concern chips */}
        <Grid item xs={12} md={7}>
          <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <Typography
              variant="h3"
              sx={{
                fontFamily: 'var(--font-fraunces), serif',
                fontSize: { xs: '1.75rem', sm: '2.25rem' },
                fontWeight: 500,
                color: 'text.primary',
                mb: 1.5,
              }}
            >
              Shop by concern
            </Typography>

            <Typography
              variant="body1"
              sx={{
                color: 'text.secondary',
                mb: 3,
                maxWidth: 480,
              }}
            >
              Tell us what your skin needs and we will show products that help.
            </Typography>

            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 1.5,
              }}
            >
              {siteConfig.concerns.map((concern) => (
                <Chip
                  key={concern}
                  label={concern}
                  onClick={() => handleConcernClick(concern)}
                  sx={{
                    borderRadius: '999px',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid',
                    borderColor: 'divider',
                    py: 2.25,
                    px: 1.5,
                    fontSize: '0.875rem',
                    fontWeight: 500,
                    cursor: 'pointer',
                    '&:hover': {
                      backgroundColor: 'blushSurface',
                      borderColor: 'primary.main',
                    },
                  }}
                />
              ))}
            </Box>
          </Box>
        </Grid>

        {/* Right: Skin Quiz Box */}
        <Grid item xs={12} md={5}>
          <Card
            sx={{
              borderRadius: '28px',
              backgroundColor: '#2A1E1E', // Dark #2A1E1E
              color: '#FFFFFF',
              border: 'none',
              p: { xs: 3.5, sm: 4 },
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              height: '100%',
              minHeight: 260,
            }}
          >
            <Box>
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  color: 'rgba(255, 255, 255, 0.6)',
                  display: 'block',
                  mb: 1.5,
                }}
              >
                SKIN QUIZ
              </Typography>

              <Typography
                variant="h4"
                sx={{
                  fontFamily: 'var(--font-fraunces), serif',
                  fontSize: { xs: '1.5rem', sm: '1.875rem' },
                  fontWeight: 500,
                  color: '#FFFFFF',
                  mb: 1.5,
                }}
              >
                Not sure where to start?
              </Typography>

              <Typography
                variant="body2"
                sx={{
                  color: 'rgba(255, 255, 255, 0.75)',
                  lineHeight: 1.6,
                  maxWidth: 360,
                  mb: 3,
                }}
              >
                Answer a few quick questions and get a routine matched to your skin
                type, concerns and budget.
              </Typography>
            </Box>

            <Button
              onClick={() => dispatch(openSkinQuiz())}
              variant="contained"
              sx={{
                borderRadius: '999px',
                backgroundColor: '#FFFFFF',
                color: '#2A1E1E',
                fontWeight: 600,
                alignSelf: 'flex-start',
                px: 3,
                py: 1.25,
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.9)',
                },
              }}
            >
              Take the skin quiz
            </Button>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
});

