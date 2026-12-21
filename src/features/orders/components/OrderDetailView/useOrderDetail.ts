'use client';

import { useParams } from 'next/navigation';
import { useProtectedRoute } from '@/features/auth';
import { useGetOrderByIdQuery } from '../../services/ordersApi';

export function useOrderDetail(initialOrderId?: string) {
  const { isAuthenticated, authChecked } = useProtectedRoute(
    'Please sign in to view order details.'
  );
  const params = useParams();
  const rawId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const orderId = initialOrderId || decodeURIComponent(rawId || '');

  const { data: order, isLoading, isError, refetch } = useGetOrderByIdQuery(orderId, {
    skip: !orderId || !isAuthenticated,
  });

  return {
    orderId,
    order,
    isLoading: !authChecked || isLoading,
    isError,
    refetch,
  };
}
