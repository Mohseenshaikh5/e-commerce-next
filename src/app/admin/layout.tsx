import * as React from 'react';
import { Box } from '@mui/material';
import { AdminSidebar } from '@/components/layout/AdminSidebar';

export const metadata = {
  title: 'Store Admin | Glow',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100vh',
        backgroundColor: '#FBF4F1',
      }}
    >
      <AdminSidebar />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2.5, sm: 4, md: 5 },
          overflowY: 'auto',
          maxWidth: '100%',
        }}
      >
        {children}
      </Box>
    </Box>
  );
}

