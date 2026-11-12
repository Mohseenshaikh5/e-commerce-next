'use client';

import * as React from 'react';
import { Box, Typography, Button, Container } from '@mui/material';
import Link from 'next/link';

export default function NotFound() {
  return (
    <Container maxWidth="sm" sx={{ py: 14, textAlign: 'center' }}>
      <Typography
        variant="h1"
        sx={{
          fontFamily: 'var(--font-fraunces), serif',
          fontSize: { xs: '4rem', sm: '6rem' },
          color: 'primary.main',
          lineHeight: 1,
          mb: 2,
        }}
      >
        404
      </Typography>

      <Typography
        variant="h4"
        sx={{
          fontFamily: 'var(--font-fraunces), serif',
          fontWeight: 600,
          mb: 1.5,
        }}
      >
        Page not found
      </Typography>

      <Typography variant="body1" sx={{ color: 'text.secondary', mb: 4 }}>
        The beauty secret you are looking for does not exist or may have moved.
      </Typography>

      <Button
        component={Link}
        href="/"
        variant="contained"
        color="primary"
        sx={{ borderRadius: '999px', px: 4, py: 1.25 }}
      >
        Return to store
      </Button>
    </Container>
  );
}

