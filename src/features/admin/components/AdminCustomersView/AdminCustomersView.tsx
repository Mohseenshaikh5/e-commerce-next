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
  LinearProgress,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { formatPrice } from '@/lib/format';
import {
  EmptyState,
  QueryErrorState,
  TableSkeleton,
} from '@/components/common';
import { useGetAdminCustomersQuery } from '@/store/api/adminApi';
import { AdminCustomersViewProps } from './AdminCustomersView.types';
import { adminCustomersViewStyles as styles } from './AdminCustomersView.styles';

export const AdminCustomersView: React.FC<AdminCustomersViewProps> = () => {
  const theme = useTheme();
  const isXs = useMediaQuery(theme.breakpoints.down('sm'));
  const { data: customers = [], isLoading, isFetching, isError, refetch } =
    useGetAdminCustomersQuery();

  return (
    <Box sx={styles.root}>
      <Box sx={styles.header}>
        <Typography variant="h3" component="h1" sx={styles.title}>
          Customer Directory
        </Typography>
        <Typography variant="body2" sx={styles.subtitle}>
          Registered clients, lifetime order frequency, and purchase totals.
        </Typography>
      </Box>

      {isFetching && !isLoading && (
        <LinearProgress sx={{ mb: 2, borderRadius: 2 }} aria-label="Refreshing customers" />
      )}

      <Card sx={styles.card}>
        {isLoading ? (
          <TableSkeleton rows={5} />
        ) : isError ? (
          <QueryErrorState
            title="Unable to load customers"
            message="Please retry loading the customer directory."
            onRetry={refetch}
          />
        ) : customers.length === 0 ? (
          <EmptyState
            title="No customers found"
            description="Registered shoppers will appear here once accounts are created."
          />
        ) : isXs ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, p: 2 }}>
            {customers.map((c) => (
              <Box
                key={c.id}
                sx={{
                  p: 2,
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: '1px',
                  backgroundColor: 'background.default',
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.75 }}>
                  <Typography variant="body2" fontWeight={700}>
                    {c.name}
                  </Typography>
                  <Typography variant="subtitle2" fontWeight={700} color="primary.main">
                    {formatPrice(c.totalSpent)}
                  </Typography>
                </Box>
                <Typography variant="caption" color="text.secondary" display="block">
                  {c.email} {c.phone ? `· ${c.phone}` : ''}
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                  {c.location} · {c.orders} orders
                </Typography>
              </Box>
            ))}
          </Box>
        ) : (
          <TableContainer sx={{ overflowX: 'auto' }}>
            <Table>
              <TableHead>
                <TableRow sx={styles.tableHeaderRow}>
                  <TableCell sx={styles.tableHeaderCell}>CUSTOMER</TableCell>
                  <TableCell sx={styles.tableHeaderCell}>CONTACT</TableCell>
                  <TableCell sx={styles.tableHeaderCell}>LOCATION</TableCell>
                  <TableCell sx={styles.tableHeaderCell}>ORDERS</TableCell>
                  <TableCell align="right" sx={styles.tableHeaderCell}>
                    TOTAL SPENT
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {customers.map((c) => (
                  <TableRow key={c.id} hover sx={styles.tableBodyRow}>
                    <TableCell sx={styles.customerName}>{c.name}</TableCell>
                    <TableCell>
                      <Typography variant="body2">{c.email}</Typography>
                      <Typography variant="caption" sx={styles.contactPhone}>
                        {c.phone}
                      </Typography>
                    </TableCell>
                    <TableCell>{c.location}</TableCell>
                    <TableCell>{c.orders}</TableCell>
                    <TableCell align="right" sx={styles.totalSpent}>
                      {formatPrice(c.totalSpent)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>
    </Box>
  );
};
