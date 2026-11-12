'use client';

import * as React from 'react';
import { Box, Typography, BoxProps } from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import StarHalfIcon from '@mui/icons-material/StarHalf';
import StarBorderIcon from '@mui/icons-material/StarBorder';

interface RatingStarsProps extends BoxProps {
  value: number;
  max?: number;
  count?: number;
  size?: 'small' | 'medium';
  showCount?: boolean;
}

export function RatingStars({
  value,
  max = 5,
  count,
  size = 'small',
  showCount = false,
  sx,
  ...props
}: RatingStarsProps) {
  const iconSize = size === 'small' ? 16 : 20;

  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.5,
        ...sx,
      }}
      {...props}
    >
      <Box sx={{ display: 'flex', color: 'primary.main' }}>
        {Array.from({ length: max }).map((_, i) => {
          const filled = i + 1 <= value;
          const half = !filled && i + 0.5 <= value;
          if (filled) {
            return <StarIcon key={i} sx={{ fontSize: iconSize }} />;
          }
          if (half) {
            return <StarHalfIcon key={i} sx={{ fontSize: iconSize }} />;
          }
          return <StarBorderIcon key={i} sx={{ fontSize: iconSize }} />;
        })}
      </Box>

      {showCount && (
        <Typography
          variant="body2"
          sx={{
            color: 'text.secondary',
            fontSize: size === 'small' ? '0.8125rem' : '0.875rem',
            ml: 0.5,
          }}
        >
          {value.toFixed(1)} {count !== undefined && `(${count})`}
        </Typography>
      )}
    </Box>
  );
}

