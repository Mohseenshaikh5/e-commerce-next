'use client';

import { useGetOrdersQuery } from '../../services/ordersApi';

export function useOrderHistory() {
  const { data: orders = [], isLoading, error } = useGetOrdersQuery();

  return {
    orders,
    isLoading,
    error,
  };
}

