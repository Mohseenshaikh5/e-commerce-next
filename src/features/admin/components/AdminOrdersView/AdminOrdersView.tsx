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
import { OrderStatus } from '@/types/order';
import { formatPrice, formatDate } from '@/lib/format';
import { StatusChip } from '../StatusChip';
import { AdminOrdersViewProps } from './AdminOrdersView.types';
import { adminOrdersViewStyles as styles } from './AdminOrdersView.styles';
import { useAdminOrders } from './useAdminOrders';

export const AdminOrdersView: React.FC<AdminOrdersViewProps> = () => {
  const { orders, filteredOrders, tabFilter, setTabFilter, handleStatusChange } = useAdminOrders();

  return (
    <Box sx={styles.root}>
      <Box sx={styles.header}>
        <Typography variant="h3" component="h1" sx={styles.title}>
          Orders Management
        </Typography>
        <Typography variant="body2" sx={styles.subtitle}>
          Process incoming customer orders, manage shipments, and update fulfillment statuses.
        </Typography>
      </Box>

      <Card sx={styles.card}>
        <Tabs
          value={tabFilter}
          onChange={(_, val) => setTabFilter(val)}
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

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={styles.tableHeaderRow}>
                <TableCell sx={styles.tableHeaderCell}>ORDER</TableCell>
                <TableCell sx={styles.tableHeaderCell}>DATE</TableCell>
                <TableCell sx={styles.tableHeaderCell}>CUSTOMER</TableCell>
                <TableCell sx={styles.tableHeaderCell}>ITEMS</TableCell>
                <TableCell sx={styles.tableHeaderCell}>AMOUNT</TableCell>
                <TableCell sx={styles.tableHeaderCell}>STATUS</TableCell>
                <TableCell align="right" sx={styles.tableHeaderCell}>
                  CHANGE STATUS
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredOrders.map((order) => (
                <TableRow key={order.id} hover sx={styles.tableBodyRow}>
                  <TableCell sx={styles.orderIdCell}>{order.id}</TableCell>
                  <TableCell sx={styles.dateCell}>{formatDate(order.createdAt)}</TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={styles.customerName}>
                      {order.customer.fullName}
                    </Typography>
                    <Typography variant="caption" sx={styles.customerLocation}>
                      {order.shippingAddress.city}, {order.shippingAddress.state}
                    </Typography>
                  </TableCell>
                  <TableCell>{order.itemCount}</TableCell>
                  <TableCell sx={styles.amountCell}>{formatPrice(order.total)}</TableCell>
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
                        sx={styles.statusSelect}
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
};
