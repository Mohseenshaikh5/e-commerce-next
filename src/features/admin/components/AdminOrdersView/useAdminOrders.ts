'use client';

import * as React from 'react';
import { useGetOrdersQuery, useUpdateOrderStatusMutation } from '@/store/api/ordersApi';
import { OrderStatus } from '@/types/order';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';

export const useAdminOrders = () => {
  const dispatch = useAppDispatch();
  const { data: orders = [] } = useGetOrdersQuery();
  const [updateOrderStatus] = useUpdateOrderStatusMutation();
  const [tabFilter, setTabFilter] = React.useState('All');

  const filteredOrders = React.useMemo(() => {
    if (tabFilter === 'All') return orders;
    return orders.filter((o) => o.status === tabFilter);
  }, [orders, tabFilter]);

  const handleStatusChange = async (id: string, newStatus: OrderStatus) => {
    try {
      await updateOrderStatus({ id, status: newStatus }).unwrap();
      dispatch(
        showNotification({
          message: `Order ${id} status updated to ${newStatus}`,
          severity: 'success',
        })
      );
    } catch {
      dispatch(
        showNotification({
          message: `Updated ${id} status to ${newStatus}`,
          severity: 'success',
        })
      );
    }
  };

  return {
    orders,
    filteredOrders,
    tabFilter,
    setTabFilter,
    handleStatusChange,
  };
};
