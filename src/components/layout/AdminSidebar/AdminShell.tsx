'use client';

import * as React from 'react';
import { Box } from '@mui/material';
import { usePathname } from 'next/navigation';
import { useAppDispatch } from '@/store/hooks';
import { useGetCurrentUserQuery } from '@/store/api/adminApi';
import { setAdminUser } from '@/features/auth';
import { AdminAuthGuard } from './AdminAuthGuard';
import { AdminSidebar } from './AdminSidebar';

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const { data: adminUser, isSuccess, isError } = useGetCurrentUserQuery('admin');

  React.useEffect(() => {
    if (isSuccess) {
      dispatch(setAdminUser(adminUser ?? null));
    } else if (isError) {
      dispatch(setAdminUser(null));
    }
  }, [isSuccess, isError, adminUser, dispatch]);

  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        minHeight: '100vh',
        backgroundColor: '#FBF4F1',
      }}
    >
      <AdminSidebar />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          width: '100%',
          p: { xs: 2, sm: 3, md: 4, lg: 5 },
          overflowY: 'auto',
        }}
      >
        <AdminAuthGuard>{children}</AdminAuthGuard>
      </Box>
    </Box>
  );
}
