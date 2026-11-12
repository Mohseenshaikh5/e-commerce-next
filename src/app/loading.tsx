'use client';

import * as React from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';

export default function Loading() {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
        gap: 2,
      }}
    >
      <CircularProgress size={44} sx={{ color: 'primary.main' }} />
      <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
        Loading beauty essentials...
      </Typography>
    </Box>
  );
}

