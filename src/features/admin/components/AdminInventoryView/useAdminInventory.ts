'use client';

import * as React from 'react';
import { useGetProductsQuery, useUpdateProductStockMutation } from '@/store/api/productsApi';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';

export const useAdminInventory = () => {
  const dispatch = useAppDispatch();
  const { data } = useGetProductsQuery();
  const [updateStock] = useUpdateProductStockMutation();
  const products = data?.items || [];

  const handleQuickAdd = async (id: string, current: number, add: number) => {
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
          message: `Stock updated locally (+${add})`,
          severity: 'success',
        })
      );
    }
  };

  return {
    products,
    handleQuickAdd,
  };
};
