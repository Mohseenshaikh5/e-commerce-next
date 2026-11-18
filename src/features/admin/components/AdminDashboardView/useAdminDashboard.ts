'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useGetOrdersQuery } from '@/store/api/ordersApi';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';

export function useAdminDashboard() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [period, setPeriod] = React.useState('Today');
  const { data: orders = [] } = useGetOrdersQuery();

  const handleQuickAction = React.useCallback(
    (action: string) => {
      switch (action) {
        case 'create-coupon':
          router.push('/admin/coupons');
          break;
        case 'edit-banner':
          router.push('/admin/content');
          break;
        case 'bulk-upload':
          dispatch(
            showNotification({
              message:
                'Bulk CSV uploader opened. Select product catalogue file.',
              severity: 'info',
            })
          );
          break;
        case 'shipping-labels':
          dispatch(
            showNotification({
              message:
                'Generating thermal shipping labels for 9 pending packages...',
              severity: 'success',
            })
          );
          break;
      }
    },
    [router, dispatch]
  );

  return {
    period,
    setPeriod,
    orders,
    handleQuickAction,
  };
}
