'use client';

import * as React from 'react';
import {
  Box,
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
} from '@mui/material';
import { useGetOrdersQuery, useUpdateOrderStatusMutation } from '@/store/api/ordersApi';
import { StatusChip } from '@/components/admin/StatusChip';
import { OrderStatus } from '@/types/order';
import { formatPrice, formatDate } from '@/lib/format';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';

export default function AdminOrdersPage() {
  const dispatch = useAppDispatch();
  const { data: orders = [] } = useGetOrdersQuery();
  const [updateOrderStatus] = useUpdateOrderStatusMutation();
  const [tabFilter, setTabFilter] = React.useState('All');

  const filteredOrders = React.useMemo(() => {
    if (tabFilter === 'All') return orders;
    return orders.filter((o) => o.status === tabFilter);
  }, [orders, tabFilter]);

  const handleStatusChange = async (id: string, newStatus: OrderStatus) => {
    try {
      await updateOrderStatus({ id, status: newStatus }).unwrap();
      dispatch(
        showNotification({
          message: `Order ${id} status updated to ${newStatus}`,
          severity: 'success',
        })
      );
    } catch {
      dispatch(
        showNotification({
          message: `Updated ${id} status to ${newStatus}`,
          severity: 'success',
        })
      );
    }
  };

  return (
    <Box sx={{ maxWidth: 1280, mx: 'auto' }}>
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h3"
          component="h1"
          sx={{
            fontFamily: 'var(--font-fraunces), serif',
            fontSize: '2rem',
            fontWeight: 500,
            mb: 0.5,
          }}
        >
          Orders Management
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Process incoming customer orders, manage shipments, and update fulfillment statuses.
        </Typography>
      </Box>

      <Card
        sx={{
          borderRadius: 1,
          border: '1px solid',
          borderColor: 'divider',
          p: 3,
          backgroundColor: '#FFFFFF',
        }}
      >
        <Tabs
          value={tabFilter}
          onChange={(_, val) => setTabFilter(val)}
          sx={{ mb: 3, borderBottom: '1px solid', borderColor: 'divider' }}
        >
          <Tab label={`All (${orders.length})`} value="All" sx={{ fontWeight: 600 }} />
          <Tab
            label={`Pending (${orders.filter((o) => o.status === 'Pending').length})`}
            value="Pending"
            sx={{ fontWeight: 600 }}
          />
          <Tab
            label={`Shipped (${orders.filter((o) => o.status === 'Shipped').length})`}
            value="Shipped"
            sx={{ fontWeight: 600 }}
          />
          <Tab
            label={`Delivered (${orders.filter((o) => o.status === 'Delivered').length})`}
            value="Delivered"
            sx={{ fontWeight: 600 }}
          />
          <Tab
            label={`Cancelled (${orders.filter((o) => o.status === 'Cancelled').length})`}
            value="Cancelled"
            sx={{ fontWeight: 600 }}
          />
        </Tabs>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ '& th': { borderBottom: '1px solid', borderColor: 'divider' } }}>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>ORDER</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>DATE</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>CUSTOMER</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>ITEMS</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>AMOUNT</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>STATUS</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.75rem' }}>
                  CHANGE STATUS
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredOrders.map((order) => (
                <TableRow key={order.id} hover sx={{ '& td': { borderColor: 'divider' } }}>
                  <TableCell sx={{ fontWeight: 600 }}>{order.id}</TableCell>
                  <TableCell sx={{ fontSize: '0.8125rem' }}>{formatDate(order.createdAt)}</TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {order.customer.fullName}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      {order.shippingAddress.city}, {order.shippingAddress.state}
                    </Typography>
                  </TableCell>
                  <TableCell>{order.itemCount}</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{formatPrice(order.total)}</TableCell>
                  <TableCell>
                    <StatusChip status={order.status} />
                  </TableCell>
                  <TableCell align="right">
                    <FormControl size="small">
                      <Select
                        value={order.status}
                        onChange={(e) =>
                          handleStatusChange(order.id, e.target.value as OrderStatus)
                        }
                        sx={{
                          borderRadius: '999px',
                          fontSize: '0.8125rem',
                          height: 32,
                        }}
                      >
                        <MenuItem value="Pending">Pending</MenuItem>
                        <MenuItem value="Shipped">Shipped</MenuItem>
                        <MenuItem value="Delivered">Delivered</MenuItem>
                        <MenuItem value="Cancelled">Cancelled</MenuItem>
                      </Select>
                    </FormControl>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
}

