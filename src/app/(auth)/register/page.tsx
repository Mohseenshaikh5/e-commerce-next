import * as React from 'react';
import { Suspense } from 'react';
import { Box, CircularProgress } from '@mui/material';
import { RegisterView } from '@/features/auth';

export const metadata = {
  title: 'Create Account | Glow',
};

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 12 }}>
          <CircularProgress size={36} color="primary" />
        </Box>
      }
    >
      <RegisterView />
    </Suspense>
  );
}
