'use client';

import * as React from 'react';
import { Box, Typography, Button, Container } from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Container maxWidth="sm" sx={{ py: 12, textAlign: 'center' }}>
      <Box
        sx={{
          width: 64,
          height: 64,
          borderRadius: '50%',
          backgroundColor: 'rgba(181, 72, 93, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mx: 'auto',
          mb: 3,
          color: 'primary.main',
        }}
      >
        <ErrorOutlineIcon sx={{ fontSize: 36 }} />
      </Box>

      <Typography
        variant="h4"
        sx={{
          fontFamily: 'var(--font-fraunces), serif',
          fontWeight: 600,
          mb: 1.5,
        }}
      >
        Something went wrong
      </Typography>

      <Typography variant="body1" sx={{ color: 'text.secondary', mb: 4 }}>
        We encountered an unexpected error while loading this page. Please try again.
      </Typography>

      <Button
        variant="contained"
        color="primary"
        onClick={() => reset()}
        sx={{ borderRadius: '999px', px: 4, py: 1.25 }}
      >
        Try again
      </Button>
    </Container>
  );
}

