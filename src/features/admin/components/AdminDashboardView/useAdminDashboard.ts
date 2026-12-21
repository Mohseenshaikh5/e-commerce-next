'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useGetOrdersQuery } from '@/store/api/ordersApi';
import { useGetAdminAnalyticsQuery } from '@/store/api/adminApi';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';

export function useAdminDashboard() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [period, setPeriod] = React.useState('All time');
  const {
    data: orders = [],
    isLoading: ordersLoading,
    isFetching: ordersFetching,
    isError: ordersError,
    refetch: refetchOrders,
  } = useGetOrdersQuery({ scope: 'admin' });
  const {
    data: analytics,
    isLoading: analyticsLoading,
    isFetching: analyticsFetching,
    isError: analyticsError,
    refetch: refetchAnalytics,
  } = useGetAdminAnalyticsQuery(period);

  const refetch = React.useCallback(() => {
    refetchOrders();
    refetchAnalytics();
  }, [refetchOrders, refetchAnalytics]);

  const handleQuickAction = React.useCallback(
    (action: string) => {
      switch (action) {
        case 'create-coupon':
          router.push('/admin/coupons');
          break;
        case 'edit-banner':
          router.push('/admin/banners');
          break;
        case 'edit-content':
          router.push('/admin/content');
          break;
        case 'add-product':
          router.push('/admin/products/new');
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
              message: `Generating thermal shipping labels for ${
                analytics?.pendingShipments ?? 0
              } pending packages...`,
              severity: 'success',
            })
          );
          break;
      }
    },
    [router, dispatch, analytics?.pendingShipments]
  );

  return {
    period,
    setPeriod,
    orders,
    analytics,
    ordersLoading,
    isLoading: ordersLoading || analyticsLoading,
    isFetching: ordersFetching || analyticsFetching,
    isError: ordersError || analyticsError,
    refetch,
    handleQuickAction,
  };
}
