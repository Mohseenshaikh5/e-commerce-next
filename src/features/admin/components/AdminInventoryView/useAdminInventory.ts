'use client';

import * as React from 'react';
import { useGetProductsQuery, useUpdateProductStockMutation } from '@/store/api/productsApi';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';

export const useAdminInventory = () => {
  const dispatch = useAppDispatch();
  const { data, isLoading, isFetching, isError, refetch } = useGetProductsQuery();
  const [updateStock] = useUpdateProductStockMutation();
  const [restockingId, setRestockingId] = React.useState<string | null>(null);
  const products = data?.items || [];

  const handleQuickAdd = async (id: string, current: number, add: number) => {
    setRestockingId(id);
    try {
      await updateStock({ id, stockCount: current + add }).unwrap();
      dispatch(
        showNotification({
          message: `Added +${add} units to stock!`,
          severity: 'success',
        })
      );
    } catch {
      dispatch(
        showNotification({
          message: 'Failed to update stock count. Please try again.',
          severity: 'error',
        })
      );
    } finally {
      setRestockingId(null);
    }
  };

  return {
    products,
    isLoading,
    isFetching,
    isError,
    refetch,
    restockingId,
    handleQuickAdd,
  };
};

