'use client';

import * as React from 'react';
import { Order } from '@/types/order';

export function useDataTable(orders: Order[]) {
  const [selectedOrder, setSelectedOrder] = React.useState<Order | null>(null);

  const handleExportCsv = React.useCallback(() => {
    const headers = 'Order ID,Customer,Items,Amount,Payment,Status,Date\n';
    const rows = orders
      .map(
        (o) =>
          `"${o.id}","${o.customer.fullName}",${o.itemCount},${o.total},"${o.paymentMethodDisplay}","${o.status}","${o.createdAt}"`
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `orders_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [orders]);

  return {
    selectedOrder,
    setSelectedOrder,
    handleExportCsv,
  };
}

