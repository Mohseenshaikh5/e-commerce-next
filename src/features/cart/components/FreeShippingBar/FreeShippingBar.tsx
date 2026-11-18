'use client';

import * as React from 'react';
import { Box, Typography, LinearProgress } from '@mui/material';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import { formatPrice } from '@/lib/format';
import { FreeShippingBarProps } from './FreeShippingBar.types';
import {
  freeShippingBarRootSx,
  alertHeaderSx,
  progressSx,
} from './FreeShippingBar.styles';

export const FreeShippingBar = React.memo(function FreeShippingBar({
  subtotal,
  freeShippingThreshold,
  amountNeededForFreeShipping,
  hasFreeShipping,
  progress: customProgress,
  sx,
}: FreeShippingBarProps) {
  if (subtotal <= 0) return null;

  const calculatedProgress = Math.min(
    100,
    Math.round(
      ((freeShippingThreshold - amountNeededForFreeShipping) /
        freeShippingThreshold) *
        100
    )
  );

  const displayProgress =
    typeof customProgress === 'number' ? customProgress : calculatedProgress;

  return (
    <Box sx={[freeShippingBarRootSx, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Box sx={alertHeaderSx}>
        <LocalShippingOutlinedIcon
          sx={{ fontSize: 18, color: 'text.secondary' }}
        />
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {hasFreeShipping ? (
            <span style={{ color: '#4C6657', fontWeight: 600 }}>
              You’ve unlocked free shipping!
            </span>
          ) : (
            <>
              Add{' '}
              <strong style={{ color: '#2A1E1E' }}>
                {formatPrice(amountNeededForFreeShipping)}
              </strong>{' '}
              more for free shipping
            </>
          )}
        </Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={displayProgress}
        sx={{
          ...progressSx,
          '& .MuiLinearProgress-bar': {
            backgroundColor: hasFreeShipping ? 'success.main' : 'primary.main',
            borderRadius: 3,
          },
        }}
      />
    </Box>
  );
});

