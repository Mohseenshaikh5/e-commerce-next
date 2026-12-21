'use client';

import * as React from 'react';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';
import { useGetAdminAnalyticsQuery } from '@/store/api/adminApi';
import { useUpdateProductStockMutation } from '@/store/api/productsApi';
import { LowStockItem } from './LowStockList.types';

export function useLowStockList(initialItems?: LowStockItem[]) {
  const dispatch = useAppDispatch();
  const { data: analytics } = useGetAdminAnalyticsQuery('All time', {
    skip: Boolean(initialItems),
  });
  const [updateStock, { isLoading: isRestocking }] = useUpdateProductStockMutation();

  const sourceItems = initialItems || analytics?.lowStockItems || [];
  const [items, setItems] = React.useState<LowStockItem[]>(sourceItems);
  const [restockItem, setRestockItem] = React.useState<LowStockItem | null>(null);
  const [unitsToAdd, setUnitsToAdd] = React.useState('25');

  React.useEffect(() => {
    setItems(initialItems || analytics?.lowStockItems || []);
  }, [initialItems, analytics?.lowStockItems]);

  const handleOpenRestock = React.useCallback((item: LowStockItem) => {
    setRestockItem(item);
    setUnitsToAdd('25');
  }, []);

  const handleCloseRestock = React.useCallback(() => {
    setRestockItem(null);
  }, []);

  const handleConfirmRestock = React.useCallback(async () => {
    if (!restockItem) return;
    const added = parseInt(unitsToAdd, 10) || 0;
    const nextStock = restockItem.leftCount + added;

    try {
      await updateStock({
        id: restockItem.id,
        stockCount: nextStock,
      }).unwrap();

      setItems((prev) =>
        prev.map((i) =>
          i.id === restockItem.id ? { ...i, leftCount: nextStock } : i
        )
      );
      dispatch(
        showNotification({
          message: `Restocked +${added} units for ${restockItem.name}!`,
          severity: 'success',
        })
      );
    } catch {
      dispatch(
        showNotification({
          message: `Failed to update stock for ${restockItem.name}`,
          severity: 'error',
        })
      );
    } finally {
      setRestockItem(null);
    }
  }, [restockItem, unitsToAdd, updateStock, dispatch]);

  return {
    items,
    restockItem,
    unitsToAdd,
    setUnitsToAdd,
    isRestocking,
    handleOpenRestock,
    handleCloseRestock,
    handleConfirmRestock,
  };
}
