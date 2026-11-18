'use client';

import { useGetProductsQuery } from '@/store/api/productsApi';

export function useAdminProducts() {
  const { data, isLoading, error } = useGetProductsQuery();
  const products = data?.items || [];

  return {
    products,
    isLoading,
    error,
  };
}
