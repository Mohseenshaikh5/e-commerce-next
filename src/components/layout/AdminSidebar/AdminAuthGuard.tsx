'use client';

import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { DashboardSkeleton } from '@/components/common';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';
import {
  selectAdminAuthChecked,
  selectIsAdmin,
} from '@/features/auth';

export function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const adminAuthChecked = useAppSelector(selectAdminAuthChecked);
  const isAdmin = useAppSelector(selectIsAdmin);

  React.useEffect(() => {
    if (!adminAuthChecked) return;
    if (!isAdmin) {
      dispatch(
        showNotification({
          message: 'Store Admin access required. Please sign in as an administrator.',
          severity: 'warning',
        })
      );
      router.replace(
        `/admin/login?redirect=${encodeURIComponent(pathname || '/admin')}`
      );
    }
  }, [adminAuthChecked, isAdmin, dispatch, router, pathname]);

  if (!adminAuthChecked || !isAdmin) {
    return <DashboardSkeleton />;
  }

  return <>{children}</>;
}
