'use client';

import * as React from 'react';
import { Box, BoxProps } from '@mui/material';

export function Section({ children, sx, ...props }: BoxProps) {
  return (
    <Box
      component="section"
      sx={{
        py: { xs: 4, sm: 6, md: 8 },
        ...sx,
      }}
      {...props}
    >
      {children}
    </Box>
  );
}

