'use client';

import * as React from 'react';
import {
  useGetOrdersQuery,
  useReconcilePaymentsMutation,
  useUpdateOrderStatusMutation,
} from '@/store/api/ordersApi';
import { Order, OrderStatus } from '@/types/order';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';

export type PaymentFilterOption =
  | 'All Payments'
  | 'Paid'
  | 'Pending'
  | 'Failed'
  | 'Refunded'
  | 'COD Pending';

export const PAYMENT_FILTER_OPTIONS: PaymentFilterOption[] = [
  'All Payments',
  'Paid',
  'Pending',
  'Failed',
  'Refunded',
  'COD Pending',
];

function matchesPaymentFilter(order: Order, filter: PaymentFilterOption): boolean {
  const status = order.paymentInfo?.status || order.paymentStatus || 'PENDING';
  const refundStatus = order.paymentInfo?.refundStatus || 'NONE';

  switch (filter) {
    case 'Paid':
      return status === 'CAPTURED';
    case 'Pending':
      return status === 'CREATED' || status === 'PENDING' || status === 'AUTHORIZED';
    case 'Failed':
      return status === 'FAILED';
    case 'Refunded':
      return (
        status === 'REFUNDED' ||
        refundStatus === 'PROCESSED' ||
        refundStatus === 'PARTIAL'
      );
    case 'COD Pending':
      return order.paymentMethod === 'cod' && status === 'PENDING';
    default:
      return true;
  }
}

export const useAdminOrders = () => {
  const dispatch = useAppDispatch();
  const {
    data: orders = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetOrdersQuery({ scope: 'admin' });
  const [updateOrderStatus] = useUpdateOrderStatusMutation();
  const [reconcilePayments, { isLoading: isReconciling }] =
    useReconcilePaymentsMutation();

  const [tabFilter, setTabFilter] = React.useState('All');
  const [paymentFilter, setPaymentFilter] =
    React.useState<PaymentFilterOption>('All Payments');
  const [updatingOrderId, setUpdatingOrderId] = React.useState<string | null>(null);
  const [selectedOrderId, setSelectedOrderId] = React.useState<string | null>(null);

  const selectedOrder = React.useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || null,
    [orders, selectedOrderId]
  );

  const filteredOrders = React.useMemo(() => {
    return orders.filter((o) => {
      const statusOk = tabFilter === 'All' || o.status === tabFilter;
      const paymentOk = matchesPaymentFilter(o, paymentFilter);
      return statusOk && paymentOk;
    });
  }, [orders, tabFilter, paymentFilter]);

  const paymentFilterCounts = React.useMemo(() => {
    const counts: Record<PaymentFilterOption, number> = {
      'All Payments': orders.length,
      Paid: 0,
      Pending: 0,
      Failed: 0,
      Refunded: 0,
      'COD Pending': 0,
    };
    for (const order of orders) {
      if (matchesPaymentFilter(order, 'Paid')) counts.Paid += 1;
      if (matchesPaymentFilter(order, 'Pending')) counts.Pending += 1;
      if (matchesPaymentFilter(order, 'Failed')) counts.Failed += 1;
      if (matchesPaymentFilter(order, 'Refunded')) counts.Refunded += 1;
      if (matchesPaymentFilter(order, 'COD Pending')) counts['COD Pending'] += 1;
    }
    return counts;
  }, [orders]);

  const handleStatusChange = async (id: string, newStatus: OrderStatus) => {
    setUpdatingOrderId(id);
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
          message: `Failed to update status for order ${id}. Please try again.`,
          severity: 'error',
        })
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleReconcile = async () => {
    try {
      const summary = await reconcilePayments({}).unwrap();
      dispatch(
        showNotification({
          message: `Reconciliation scanned ${summary.scanned} intent(s): ${summary.recoveredOrders} order(s) recovered, ${summary.markedFailed} marked failed.`,
          severity: summary.errors > 0 ? 'warning' : 'success',
        })
      );
    } catch (err: unknown) {
      const errObj = err as { data?: { error?: { message?: string } } };
      dispatch(
        showNotification({
          message:
            errObj?.data?.error?.message ||
            'Unable to run payment reconciliation right now.',
          severity: 'error',
        })
      );
    }
  };

  return {
    orders,
    filteredOrders,
    tabFilter,
    setTabFilter,
    paymentFilter,
    setPaymentFilter,
    paymentFilterCounts,
    selectedOrder,
    setSelectedOrderId,
    handleStatusChange,
    handleReconcile,
    isReconciling,
    isLoading,
    isFetching,
    isError,
    refetch,
    updatingOrderId,
  };
};
