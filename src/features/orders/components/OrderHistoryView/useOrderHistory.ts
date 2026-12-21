'use client';

import { useAuth, useProtectedRoute } from '@/features/auth';
import { useGetOrdersQuery } from '../../services/ordersApi';

export function useOrderHistory() {
  const { user, isAuthenticated, authChecked } = useAuth();
  useProtectedRoute('Please sign in to view your orders.');

  const emailFilter = user?.role === 'customer' ? user.email : undefined;
  const {
    data: orders = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetOrdersQuery(emailFilter, {
    skip: !isAuthenticated,
  });

  return {
    orders,
    isLoading: !authChecked || isLoading,
    isFetching,
    isError,
    isAuthenticated,
    error,
    refetch,
  };
}
