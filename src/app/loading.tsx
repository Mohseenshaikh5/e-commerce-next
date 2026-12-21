'use client';

import * as React from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';

export default function Loading() {
  return (
    <Box
      role="status"
      aria-live="polite"
      aria-label="Loading page"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '55vh',
        px: 2,
        gap: 2,
      }}
    >
      <CircularProgress size={40} thickness={4} sx={{ color: 'primary.main' }} />
      <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
        Loading beauty essentials...
      </Typography>
    </Box>
  );
}
