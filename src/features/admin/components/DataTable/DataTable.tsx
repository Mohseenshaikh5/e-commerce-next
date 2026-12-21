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
  useMediaQuery,
  useTheme,
} from '@mui/material';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  EmptyState,
  QueryErrorState,
  TableSkeleton,
} from '@/components/common';
import { StatusChip } from '../StatusChip';

const OrderDetailDialog = dynamic(
  () => import('../OrderDetailDialog').then((m) => m.OrderDetailDialog),
  { ssr: false }
);
import { formatPrice, formatDate } from '@/lib/format';
import { DataTableProps } from './DataTable.types';
import { useDataTable } from './useDataTable';
import {
  dataTableCardSx,
  tableHeaderBoxSx,
  tableTitleSx,
  exportButtonSx,
  viewAllButtonSx,
  openDetailsBtnSx,
} from './DataTable.styles';

export const DataTable = React.memo(function DataTable({
  orders,
  title = 'Recent orders',
  showActions = true,
  isLoading = false,
  isError = false,
  onRetry,
  sx,
}: DataTableProps) {
  const theme = useTheme();
  const isXs = useMediaQuery(theme.breakpoints.down('sm'));
  const { selectedOrder, setSelectedOrder, handleExportCsv } =
    useDataTable(orders);

  return (
    <Card sx={[dataTableCardSx, ...(Array.isArray(sx) ? sx : [sx])]}>
      {/* Header */}
      <Box sx={{ ...tableHeaderBoxSx, flexWrap: 'wrap', gap: 1.5 }}>
        <Typography variant="h5" sx={tableTitleSx}>
          {title}
        </Typography>

        {showActions && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            <Button
              variant="outlined"
              color="secondary"
              size="small"
              onClick={handleExportCsv}
              disabled={orders.length === 0}
              sx={exportButtonSx}
            >
              Export CSV
            </Button>

            <Button
              component={Link}
              href="/admin/orders"
              variant="contained"
              color="secondary"
              size="small"
              sx={viewAllButtonSx}
            >
              View all orders
            </Button>
          </Box>
        )}
      </Box>

      {isLoading ? (
        <TableSkeleton rows={4} />
      ) : isError ? (
        <QueryErrorState
          title="Could not load recent orders"
          message="Please retry to fetch recent orders."
          onRetry={onRetry}
        />
      ) : orders.length === 0 ? (
        <EmptyState
          title="No recent orders"
          description="Incoming customer orders will appear here once placed."
        />
      ) : isXs ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {orders.map((order) => (
            <Box
              key={order.id}
              sx={{
                p: 2,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '1px',
                backgroundColor: 'background.default',
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 1 }}>
                <Typography variant="body2" fontWeight={700}>
                  {order.id}
                </Typography>
                <StatusChip status={order.status} />
              </Box>
              <Typography variant="body2" fontWeight={600}>
                {order.customer.fullName}
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1.25 }}>
                {order.itemCount} items · {order.paymentMethodDisplay}
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="subtitle1" fontWeight={700}>
                  {formatPrice(order.total)}
                </Typography>
                <Button
                  size="small"
                  variant="outlined"
                  color="secondary"
                  onClick={() => setSelectedOrder(order)}
                  sx={openDetailsBtnSx}
                >
                  Open details
                </Button>
              </Box>
            </Box>
          ))}
        </Box>
      ) : (
      <TableContainer sx={{ overflowX: 'auto' }}>
        <Table sx={{ minWidth: 650 }}>
          <TableHead>
            <TableRow
              sx={{ '& th': { borderBottom: '1px solid', borderColor: 'divider' } }}
            >
              <TableCell
                sx={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: 'text.secondary',
                  letterSpacing: '0.05em',
                }}
              >
                ORDER
              </TableCell>
              <TableCell
                sx={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: 'text.secondary',
                  letterSpacing: '0.05em',
                }}
              >
                CUSTOMER
              </TableCell>
              <TableCell
                sx={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: 'text.secondary',
                  letterSpacing: '0.05em',
                }}
              >
                ITEMS
              </TableCell>
              <TableCell
                sx={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: 'text.secondary',
                  letterSpacing: '0.05em',
                }}
              >
                AMOUNT
              </TableCell>
              <TableCell
                sx={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: 'text.secondary',
                  letterSpacing: '0.05em',
                }}
              >
                PAYMENT
              </TableCell>
              <TableCell
                sx={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: 'text.secondary',
                  letterSpacing: '0.05em',
                }}
              >
                STATUS
              </TableCell>
              <TableCell
                align="right"
                sx={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: 'text.secondary',
                  letterSpacing: '0.05em',
                }}
              >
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
                <TableCell
                  sx={{
                    fontWeight: 600,
                    color: 'text.primary',
                    fontSize: '0.875rem',
                  }}
                >
                  {order.id}
                </TableCell>
                <TableCell sx={{ fontSize: '0.875rem', color: 'text.primary' }}>
                  {order.customer.fullName}
                </TableCell>
                <TableCell
                  sx={{ fontSize: '0.875rem', color: 'text.secondary' }}
                >
                  {order.itemCount}
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    color: 'text.primary',
                  }}
                >
                  {formatPrice(order.total)}
                </TableCell>
                <TableCell
                  sx={{ fontSize: '0.875rem', color: 'text.secondary' }}
                >
                  {order.paymentMethodDisplay}
                </TableCell>
                <TableCell>
                  <StatusChip status={order.status} />
                </TableCell>
                <TableCell align="right">
                  <Button
                    size="small"
                    onClick={() => setSelectedOrder(order)}
                    sx={openDetailsBtnSx}
                  >
                    Open
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      )}

      {/* Order Details Dialog */}
      <OrderDetailDialog
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
      />
    </Card>
  );
});

