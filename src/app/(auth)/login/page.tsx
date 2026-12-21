import * as React from 'react';
import { Suspense } from 'react';
import { Box, CircularProgress } from '@mui/material';
import { LoginView } from '@/features/auth';

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 12 }}>
          <CircularProgress size={36} color="primary" />
        </Box>
      }
    >
      <LoginView />
    </Suspense>
  );
}
