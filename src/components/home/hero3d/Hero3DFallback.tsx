'use client';

import * as React from 'react';
import { Box, SxProps, Theme, useTheme } from '@mui/material';
import { ProductIllustration } from '@/components/common/ProductIllustration';

interface Hero3DFallbackProps {
  sx?: SxProps<Theme>;
}

export const Hero3DFallback: React.FC<Hero3DFallbackProps> = React.memo(
  function Hero3DFallback({ sx }) {
    const theme = useTheme();

    return (
      <Box
        role="img"
        aria-label="Glow beauty product showcase illustration"
        sx={{
          width: '100%',
          height: '100%',
          aspectRatio: '1 / 0.92',
          minHeight: { xs: 360, sm: 420, md: 480 },
          backgroundColor: 'blushSurface',
          borderRadius: { xs: 5, md: 7 },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          p: { xs: 3, md: 5 },
          overflow: 'hidden',
          ...sx,
        }}
      >
        {/* Soft decorative circular backdrop */}
        <Box
          sx={{
            position: 'absolute',
            width: '78%',
            height: '78%',
            borderRadius: '50%',
            backgroundColor: theme.palette.tokens?.tints?.softPink || 'rgba(240, 221, 224, 0.65)',
          }}
        />

        {/* Static Illustration Cluster */}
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
            color={theme.palette.primary.main}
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
    );
  }
);
