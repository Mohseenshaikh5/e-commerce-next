'use client';

import { useParams } from 'next/navigation';
import { useGetOrderByIdQuery } from '../../services/ordersApi';

export function useOrderSuccess(initialOrderId?: string) {
  const params = useParams();
  const rawId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const orderId = initialOrderId || decodeURIComponent(rawId || '');

  const { data: order, isLoading, isError, refetch } = useGetOrderByIdQuery(orderId, {
    skip: !orderId,
  });

  return {
    orderId,
    order,
    isLoading,
    isError,
    refetch,
  };
}

