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
  Chip,
  Button,
  CircularProgress,
  LinearProgress,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  EmptyState,
  QueryErrorState,
  TableSkeleton,
} from '@/components/common';
import { AdminInventoryViewProps } from './AdminInventoryView.types';
import { adminInventoryViewStyles as styles } from './AdminInventoryView.styles';
import { useAdminInventory } from './useAdminInventory';

export const AdminInventoryView: React.FC<AdminInventoryViewProps> = () => {
  const theme = useTheme();
  const isXs = useMediaQuery(theme.breakpoints.down('sm'));
  const { products, isLoading, isFetching, isError, refetch, restockingId, handleQuickAdd } =
    useAdminInventory();

  return (
    <Box sx={styles.root}>
      <Box sx={styles.header}>
        <Typography variant="h3" component="h1" sx={styles.title}>
          Warehouse Inventory
        </Typography>
        <Typography variant="body2" sx={styles.subtitle}>
          Real-time stock monitoring, low-stock threshold alerts, and one-click restocking.
        </Typography>
      </Box>

      {isFetching && !isLoading && (
        <LinearProgress sx={{ mb: 2, borderRadius: 2 }} aria-label="Refreshing inventory" />
      )}

      <Card sx={styles.card}>
        {isLoading ? (
          <TableSkeleton rows={6} />
        ) : isError ? (
          <QueryErrorState
            title="Unable to load inventory"
            message="Please retry loading warehouse inventory."
            onRetry={refetch}
          />
        ) : products.length === 0 ? (
          <EmptyState
            title="No inventory items"
            description="Products will appear here once added to your catalogue."
          />
        ) : isXs ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, p: 2 }}>
            {products.map((p) => {
              const isLow = p.stockCount <= 5;
              const isRestocking = restockingId === p.id;
              return (
                <Box
                  key={p.id}
                  sx={{
                    p: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 3,
                    backgroundColor: 'background.default',
                  }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1, mb: 1 }}>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="body2" fontWeight={700}>
                        {p.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" display="block">
                        {p.category} · {p.stockCount} units
                      </Typography>
                    </Box>
                    <Chip
                      label={isLow ? 'Low stock' : 'Optimal'}
                      size="small"
                      sx={{
                        backgroundColor: isLow ? '#FBEBC8' : '#E0ECE3',
                        color: isLow ? '#8A5A00' : '#4C6657',
                        fontWeight: 600,
                        flexShrink: 0,
                      }}
                    />
                  </Box>
                  <Button
                    size="small"
                    variant="outlined"
                    color="secondary"
                    fullWidth
                    disabled={isRestocking}
                    onClick={() => handleQuickAdd(p.id, p.stockCount, 25)}
                    sx={styles.restockBtn}
                  >
                    {isRestocking ? <CircularProgress size={16} /> : '+25 units'}
                  </Button>
                </Box>
              );
            })}
          </Box>
        ) : (
        <TableContainer sx={{ overflowX: 'auto' }}>
          <Table>
            <TableHead>
              <TableRow sx={styles.tableHeaderRow}>
                <TableCell sx={styles.tableHeaderCell}>PRODUCT</TableCell>
                <TableCell sx={styles.tableHeaderCell}>CATEGORY</TableCell>
                <TableCell sx={styles.tableHeaderCell}>CURRENT STOCK</TableCell>
                <TableCell sx={styles.tableHeaderCell}>STATUS</TableCell>
                <TableCell align="right" sx={styles.tableHeaderCell}>
                  QUICK RESTOCK
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {products.map((p) => {
                const isLow = p.stockCount <= 5;
                return (
                  <TableRow key={p.id} hover sx={styles.tableBodyRow}>
                    <TableCell>
                      <Typography variant="body2" sx={styles.productName}>
                        {p.name}
                      </Typography>
                      <Typography variant="caption" sx={styles.productSubtitle}>
                        {p.subtitle}
                      </Typography>
                    </TableCell>
                    <TableCell>{p.category}</TableCell>
                    <TableCell sx={styles.stockCount}>{p.stockCount} units</TableCell>
                    <TableCell>
                      <Chip
                        label={isLow ? 'Low stock' : 'Optimal'}
                        size="small"
                        sx={{
                          backgroundColor: isLow ? '#FBEBC8' : '#E0ECE3',
                          color: isLow ? '#8A5A00' : '#4C6657',
                          fontWeight: 600,
                        }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Button
                        size="small"
                        variant="outlined"
                        color="secondary"
                        disabled={restockingId === p.id}
                        onClick={() => handleQuickAdd(p.id, p.stockCount, 25)}
                        sx={styles.restockBtn}
                      >
                        {restockingId === p.id ? <CircularProgress size={16} /> : '+25 units'}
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
    </Box>
  );
};

