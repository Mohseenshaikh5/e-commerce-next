'use client';

import * as React from 'react';
import { Box, Typography } from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import StarHalfIcon from '@mui/icons-material/StarHalf';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import { RatingStarsProps } from './RatingStars.types';
import * as styles from './RatingStars.styles';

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
      sx={[
        styles.containerSx,
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...props}
    >
      <Box sx={styles.starGroupSx}>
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

      {showCount && count !== undefined && (
        <Typography
          variant="caption"
          sx={styles.countTextSx}
        >
          ({count})
        </Typography>
      )}
    </Box>
  );
}
