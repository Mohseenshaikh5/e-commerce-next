import * as React from 'react';
import { Suspense } from 'react';
import { Box, CircularProgress } from '@mui/material';
import { AdminLoginView } from '@/features/auth';

export const metadata = {
  title: 'Admin Sign In | Glow',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <Box
          sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#FBF4F1',
          }}
        >
          <CircularProgress size={36} color="secondary" />
        </Box>
      }
    >
      <AdminLoginView />
    </Suspense>
  );
}
