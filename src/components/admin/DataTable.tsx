'use client';

import * as React from 'react';
import {
  Card,
  Box,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
} from '@mui/material';
import Link from 'next/link';
import { Order } from '@/types/order';
import { StatusChip } from './StatusChip';
import { formatPrice, formatDate } from '@/lib/format';

interface DataTableProps {
  orders: Order[];
  title?: string;
  showActions?: boolean;
}

export const DataTable = React.memo(function DataTable({
  orders,
  title = 'Recent orders',
  showActions = true,
}: DataTableProps) {
  const [selectedOrder, setSelectedOrder] = React.useState<Order | null>(null);

  const handleExportCsv = () => {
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
  };

  return (
    <Card
      sx={{
        borderRadius: '24px',
        border: '1px solid',
        borderColor: 'divider',
        backgroundColor: '#FFFFFF',
        p: { xs: 2.5, sm: 3.5 },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: 2,
          mb: 3,
        }}
      >
        <Typography
          variant="h5"
          sx={{
            fontFamily: 'var(--font-fraunces), serif',
            fontWeight: 600,
            fontSize: '1.25rem',
          }}
        >
          {title}
        </Typography>

        {showActions && (
          <Box sx={{ display: 'flex', gap: 1.5 }}>
            <Button
              variant="outlined"
              color="secondary"
              size="small"
              onClick={handleExportCsv}
              sx={{
                borderRadius: '999px',
                borderColor: 'divider',
                px: 2,
                fontSize: '0.8125rem',
              }}
            >
              Export CSV
            </Button>

            <Button
              component={Link}
              href="/admin/orders"
              variant="contained"
              color="secondary"
              size="small"
              sx={{
                borderRadius: '999px',
                backgroundColor: '#2A1E1E',
                color: '#FFFFFF',
                px: 2,
                fontSize: '0.8125rem',
                '&:hover': { backgroundColor: '#3D2D2D' },
              }}
            >
              View all orders
            </Button>
          </Box>
        )}
      </Box>

      {/* Orders Table */}
      <TableContainer>
        <Table sx={{ minWidth: 650 }}>
          <TableHead>
            <TableRow sx={{ '& th': { borderBottom: '1px solid', borderColor: 'divider' } }}>
              <TableCell sx={{ fontSize: '0.75rem', fontWeight: 700, color: 'text.secondary', letterSpacing: '0.05em' }}>
                ORDER
              </TableCell>
              <TableCell sx={{ fontSize: '0.75rem', fontWeight: 700, color: 'text.secondary', letterSpacing: '0.05em' }}>
                CUSTOMER
              </TableCell>
              <TableCell sx={{ fontSize: '0.75rem', fontWeight: 700, color: 'text.secondary', letterSpacing: '0.05em' }}>
                ITEMS
              </TableCell>
              <TableCell sx={{ fontSize: '0.75rem', fontWeight: 700, color: 'text.secondary', letterSpacing: '0.05em' }}>
                AMOUNT
              </TableCell>
              <TableCell sx={{ fontSize: '0.75rem', fontWeight: 700, color: 'text.secondary', letterSpacing: '0.05em' }}>
                PAYMENT
              </TableCell>
              <TableCell sx={{ fontSize: '0.75rem', fontWeight: 700, color: 'text.secondary', letterSpacing: '0.05em' }}>
                STATUS
              </TableCell>
              <TableCell align="right" sx={{ fontSize: '0.75rem', fontWeight: 700, color: 'text.secondary', letterSpacing: '0.05em' }}>
                ACTION
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.map((order) => (
              <TableRow
                key={order.id}
                hover
                sx={{
                  '&:last-child td, &:last-child th': { border: 0 },
                  '& td': { borderColor: 'divider', py: 1.75 },
                }}
              >
                <TableCell sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.875rem' }}>
                  {order.id}
                </TableCell>
                <TableCell sx={{ fontSize: '0.875rem', color: 'text.primary' }}>
                  {order.customer.fullName}
                </TableCell>
                <TableCell sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
                  {order.itemCount}
                </TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', color: 'text.primary' }}>
                  {formatPrice(order.total)}
                </TableCell>
                <TableCell sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
                  {order.paymentMethodDisplay}
                </TableCell>
                <TableCell>
                  <StatusChip status={order.status} />
                </TableCell>
                <TableCell align="right">
                  <Button
                    size="small"
                    onClick={() => setSelectedOrder(order)}
                    sx={{
                      p: 0,
                      minHeight: 'auto',
                      fontWeight: 600,
                      color: 'text.primary',
                      fontSize: '0.8125rem',
                      '&:hover': { backgroundColor: 'transparent', color: 'primary.main' },
                    }}
                  >
                    Open
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Order Details Dialog */}
      <Dialog
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        fullWidth
        maxWidth="sm"
        PaperProps={{ sx: { borderRadius: 4, p: 1.5 } }}
      >
        <DialogTitle
          sx={{
            fontFamily: 'var(--font-fraunces), serif',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span>Order Details {selectedOrder?.id}</span>
          {selectedOrder && <StatusChip status={selectedOrder.status} />}
        </DialogTitle>

        <DialogContent sx={{ py: 2 }}>
          {selectedOrder && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {/* Customer */}
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                  CUSTOMER & CONTACT
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {selectedOrder.customer.fullName}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {selectedOrder.customer.email} · {selectedOrder.customer.phone}
                </Typography>
              </Box>

              <Divider />

              {/* Shipping Address */}
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                  SHIPPING ADDRESS
                </Typography>
                <Typography variant="body2">
                  {selectedOrder.shippingAddress.addressLine1}
                  {selectedOrder.shippingAddress.addressLine2 && `, ${selectedOrder.shippingAddress.addressLine2}`}
                </Typography>
                <Typography variant="body2">
                  {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} –{' '}
                  {selectedOrder.shippingAddress.pincode}
                </Typography>
              </Box>

              <Divider />

              {/* Items */}
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, mb: 1, display: 'block' }}>
                  ITEMS ORDERED ({selectedOrder.itemCount})
                </Typography>
                {selectedOrder.items.map((it) => (
                  <Box
                    key={it.id}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      py: 0.75,
                    }}
                  >
                    <Typography variant="body2">
                      {it.quantity}x {it.name} {it.shade && `(${it.shade.name})`}
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {formatPrice(it.price * it.quantity)}
                    </Typography>
                  </Box>
                ))}
              </Box>

              <Divider />

              {/* Total & Payment */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                    Payment method: {selectedOrder.paymentMethodDisplay}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                    Ordered on: {formatDate(selectedOrder.createdAt)}
                  </Typography>
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  {formatPrice(selectedOrder.total)}
                </Typography>
              </Box>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setSelectedOrder(null)} variant="contained" color="secondary">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
});

