'use client';

import * as React from 'react';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';
import { LowStockItem } from './LowStockList.types';

const defaultLowStockItems: LowStockItem[] = [
  {
    id: 'prod-1',
    name: 'Velvet Matte Lipstick',
    subtitle: 'Shade: Brick Red',
    leftCount: 4,
  },
  {
    id: 'prod-9',
    name: 'Retinol Night Serum',
    subtitle: '30 ml',
    leftCount: 3,
  },
  {
    id: 'prod-3',
    name: 'Hydra Gel Moisturiser',
    subtitle: '50 g',
    leftCount: 5,
  },
  {
    id: 'prod-6',
    name: 'Rose Cream Blush',
    subtitle: 'Shade: Coral',
    leftCount: 2,
  },
];

export function useLowStockList(initialItems: LowStockItem[] = defaultLowStockItems) {
  const dispatch = useAppDispatch();
  const [items, setItems] = React.useState<LowStockItem[]>(initialItems);
  const [restockItem, setRestockItem] = React.useState<LowStockItem | null>(null);
  const [unitsToAdd, setUnitsToAdd] = React.useState('25');

  const handleOpenRestock = React.useCallback((item: LowStockItem) => {
    setRestockItem(item);
    setUnitsToAdd('25');
  }, []);

  const handleCloseRestock = React.useCallback(() => {
    setRestockItem(null);
  }, []);

  const handleConfirmRestock = React.useCallback(() => {
    if (!restockItem) return;
    const added = parseInt(unitsToAdd, 10) || 0;
    setItems((prev) =>
      prev.map((i) =>
        i.id === restockItem.id ? { ...i, leftCount: i.leftCount + added } : i
      )
    );
    dispatch(
      showNotification({
        message: `Restocked ${added} units for ${restockItem.name}!`,
        severity: 'success',
      })
    );
    setRestockItem(null);
  }, [restockItem, unitsToAdd, dispatch]);

  return {
    items,
    restockItem,
    unitsToAdd,
    setUnitsToAdd,
    handleOpenRestock,
    handleCloseRestock,
    handleConfirmRestock,
  };
}
