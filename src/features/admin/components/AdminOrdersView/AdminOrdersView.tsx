'use client';

import * as React from 'react';
import {
  Box,
  Button,
  Chip,
  Typography,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Select,
  MenuItem,
  FormControl,
  Tabs,
  Tab,
  LinearProgress,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import dynamic from 'next/dynamic';
import SyncRoundedIcon from '@mui/icons-material/SyncRounded';
import { OrderStatus } from '@/types/order';
import { formatPrice, formatDate } from '@/lib/format';
import {
  ActionButton,
  EmptyState,
  Loader,
  QueryErrorState,
  TableSkeleton,
} from '@/components/common';
import { StatusChip } from '../StatusChip';
import { AdminOrdersViewProps } from './AdminOrdersView.types';
import { adminOrdersViewStyles as styles } from './AdminOrdersView.styles';
import { PAYMENT_FILTER_OPTIONS, useAdminOrders } from './useAdminOrders';

const OrderDetailDialog = dynamic(
  () => import('../OrderDetailDialog').then((m) => m.OrderDetailDialog),
  { ssr: false }
);

export const AdminOrdersView: React.FC<AdminOrdersViewProps> = () => {
  const theme = useTheme();
  const isXs = useMediaQuery(theme.breakpoints.down('sm'));
  const {
    orders,
    filteredOrders,
    tabFilter,
    setTabFilter,
    paymentFilter,
    setPaymentFilter,
    paymentFilterCounts,
    selectedOrder,
    setSelectedOrderId,
    handleStatusChange,
    handleReconcile,
    isReconciling,
    isLoading,
    isFetching,
    isError,
    refetch,
    updatingOrderId,
  } = useAdminOrders();

  return (
    <Box sx={styles.root}>
      <Box
        sx={{
          ...styles.header,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h3" component="h1" sx={styles.title}>
            Orders Management
          </Typography>
          <Typography variant="body2" sx={styles.subtitle}>
            Track UPI &amp; COD payments, inspect Razorpay references, issue refunds, and update fulfillment statuses.
          </Typography>
        </Box>

        <ActionButton
          variant="outlined"
          color="secondary"
          onClick={handleReconcile}
          loading={isReconciling}
          loadingText="Reconciling..."
          startIcon={<SyncRoundedIcon />}
          sx={{ minHeight: 42, borderRadius: '999px', px: 2.5 }}
        >
          Reconcile Payments
        </ActionButton>
      </Box>

      {isFetching && !isLoading && (
        <LinearProgress sx={{ mb: 2, borderRadius: 2 }} aria-label="Refreshing orders" />
      )}

      <Card sx={styles.card}>
        <Tabs
          value={tabFilter}
          onChange={(_, val) => setTabFilter(val)}
          variant="scrollable"
          scrollButtons="auto"
          sx={styles.tabs}
        >
          <Tab label={`All (${orders.length})`} value="All" sx={styles.tab} />
          <Tab
            label={`Pending (${orders.filter((o) => o.status === 'Pending').length})`}
            value="Pending"
            sx={styles.tab}
          />
          <Tab
            label={`Shipped (${orders.filter((o) => o.status === 'Shipped').length})`}
            value="Shipped"
            sx={styles.tab}
          />
          <Tab
            label={`Delivered (${orders.filter((o) => o.status === 'Delivered').length})`}
            value="Delivered"
            sx={styles.tab}
          />
          <Tab
            label={`Cancelled (${orders.filter((o) => o.status === 'Cancelled').length})`}
            value="Cancelled"
            sx={styles.tab}
          />
        </Tabs>

        {/* Payment Filter Bar */}
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 1,
            mb: 2.5,
            alignItems: 'center',
          }}
          role="group"
          aria-label="Filter orders by payment status"
        >
          <Typography
            variant="caption"
            sx={{ color: 'text.secondary', fontWeight: 700, mr: 0.5 }}
          >
            PAYMENT:
          </Typography>
          {PAYMENT_FILTER_OPTIONS.map((option) => {
            const active = paymentFilter === option;
            return (
              <Chip
                key={option}
                label={`${option} (${paymentFilterCounts[option]})`}
                size="small"
                clickable
                onClick={() => setPaymentFilter(option)}
                color={active ? 'primary' : 'default'}
                variant={active ? 'filled' : 'outlined'}
                sx={{ fontWeight: 600 }}
              />
            );
          })}
        </Box>

        {isLoading ? (
          <TableSkeleton rows={5} />
        ) : isError ? (
          <QueryErrorState
            title="Unable to load orders"
            message="Please retry loading store orders."
            onRetry={refetch}
          />
        ) : filteredOrders.length === 0 ? (
          <EmptyState
            title="No orders in this filter"
            description="Orders matching the selected fulfillment and payment filters will appear here."
          />
        ) : isXs ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {filteredOrders.map((order) => {
              const pStatus =
                order.paymentInfo?.status || order.paymentStatus || 'PENDING';
              const rStatus = order.paymentInfo?.refundStatus || 'NONE';
              return (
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
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 1,
                      mb: 1,
                      flexWrap: 'wrap',
                    }}
                  >
                    <Typography variant="body2" fontWeight={700}>
                      {order.id}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
                      <StatusChip status={order.status} />
                      <StatusChip status={pStatus} />
                      {rStatus !== 'NONE' && <StatusChip status={rStatus} />}
                    </Box>
                  </Box>
                  <Typography variant="body2" fontWeight={600}>
                    {order.customer.fullName}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    display="block"
                  >
                    {formatDate(order.paymentInfo?.capturedAt || order.createdAt)} ·{' '}
                    {order.paymentMethodDisplay} · {formatPrice(order.total)}
                  </Typography>
                  {order.paymentInfo?.razorpayPaymentId && (
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      display="block"
                      sx={{ fontFamily: 'monospace', mt: 0.25, wordBreak: 'break-all' }}
                    >
                      Pay ID: {order.paymentInfo.razorpayPaymentId}
                    </Typography>
                  )}
                  <Box
                    sx={{
                      display: 'flex',
                      gap: 1,
                      mt: 1.5,
                      alignItems: 'center',
                    }}
                  >
                    <FormControl
                      size="small"
                      fullWidth
                      disabled={updatingOrderId === order.id}
                    >
                      <Select
                        value={order.status}
                        onChange={(e) =>
                          handleStatusChange(order.id, e.target.value as OrderStatus)
                        }
                        endAdornment={
                          updatingOrderId === order.id ? (
                            <Loader inline size={16} sx={{ mr: 3 }} label="Updating order status" />
                          ) : null
                        }
                      >
                        <MenuItem value="Pending">Pending</MenuItem>
                        <MenuItem value="Shipped">Shipped</MenuItem>
                        <MenuItem value="Delivered">Delivered</MenuItem>
                        <MenuItem value="Cancelled">Cancelled</MenuItem>
                      </Select>
                    </FormControl>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => setSelectedOrderId(order.id)}
                      sx={{ minHeight: 40, flexShrink: 0 }}
                    >
                      Details
                    </Button>
                  </Box>
                </Box>
              );
            })}
          </Box>
        ) : (
          <TableContainer sx={{ overflowX: 'auto' }}>
            <Table>
              <TableHead>
                <TableRow sx={styles.tableHeaderRow}>
                  <TableCell sx={styles.tableHeaderCell}>ORDER</TableCell>
                  <TableCell sx={styles.tableHeaderCell}>DATE</TableCell>
                  <TableCell sx={styles.tableHeaderCell}>CUSTOMER</TableCell>
                  <TableCell sx={styles.tableHeaderCell}>PAYMENT</TableCell>
                  <TableCell sx={styles.tableHeaderCell}>GATEWAY REF</TableCell>
                  <TableCell sx={styles.tableHeaderCell}>AMOUNT</TableCell>
                  <TableCell sx={styles.tableHeaderCell}>FULFILLMENT</TableCell>
                  <TableCell align="right" sx={styles.tableHeaderCell}>
                    ACTIONS
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredOrders.map((order) => {
                  const pStatus =
                    order.paymentInfo?.status || order.paymentStatus || 'PENDING';
                  const rStatus = order.paymentInfo?.refundStatus || 'NONE';
                  const txDate =
                    order.paymentInfo?.capturedAt ||
                    order.paymentInfo?.createdAt ||
                    order.createdAt;
                  return (
                    <TableRow key={order.id} hover sx={styles.tableBodyRow}>
                      <TableCell sx={styles.orderIdCell}>{order.id}</TableCell>
                      <TableCell sx={styles.dateCell}>{formatDate(txDate)}</TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={styles.customerName}>
                          {order.customer.fullName}
                        </Typography>
                        <Typography variant="caption" sx={styles.customerLocation}>
                          {order.shippingAddress.city},{' '}
                          {order.shippingAddress.state}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-start',
                            gap: 0.5,
                          }}
                        >
                          <Typography variant="caption" fontWeight={700}>
                            {order.paymentMethodDisplay}
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                            <StatusChip status={pStatus} />
                            {rStatus !== 'NONE' && <StatusChip status={rStatus} />}
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="caption"
                          sx={{
                            fontFamily: 'monospace',
                            display: 'block',
                            color: 'text.primary',
                          }}
                        >
                          {order.paymentInfo?.razorpayPaymentId || '—'}
                        </Typography>
                        {order.paymentInfo?.razorpayOrderId && (
                          <Typography
                            variant="caption"
                            sx={{
                              fontFamily: 'monospace',
                              display: 'block',
                              color: 'text.secondary',
                              fontSize: '0.7rem',
                            }}
                          >
                            {order.paymentInfo.razorpayOrderId}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell sx={styles.amountCell}>
                        {formatPrice(order.paymentInfo?.amount ?? order.total)}
                        {(order.paymentInfo?.refundedAmount ?? 0) > 0 && (
                          <Typography
                            variant="caption"
                            display="block"
                            color="text.secondary"
                          >
                            -{formatPrice(order.paymentInfo!.refundedAmount)} ref
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-start',
                            gap: 0.75,
                          }}
                        >
                          <StatusChip status={order.status} />
                          <FormControl
                            size="small"
                            disabled={updatingOrderId === order.id}
                          >
                            <Select
                              value={order.status}
                              onChange={(e) =>
                                handleStatusChange(
                                  order.id,
                                  e.target.value as OrderStatus
                                )
                              }
                              endAdornment={
                                updatingOrderId === order.id ? (
                                  <Loader inline size={16} sx={{ mr: 3 }} label="Updating order status" />
                                ) : null
                              }
                              sx={styles.statusSelect}
                            >
                              <MenuItem value="Pending">Pending</MenuItem>
                              <MenuItem value="Shipped">Shipped</MenuItem>
                              <MenuItem value="Delivered">Delivered</MenuItem>
                              <MenuItem value="Cancelled">Cancelled</MenuItem>
                            </Select>
                          </FormControl>
                        </Box>
                      </TableCell>
                      <TableCell align="right">
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => setSelectedOrderId(order.id)}
                          sx={{ borderRadius: '999px' }}
                        >
                          Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      <OrderDetailDialog
        order={selectedOrder}
        onClose={() => setSelectedOrderId(null)}
      />
    </Box>
  );
};
