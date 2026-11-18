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
} from '@mui/material';
import { AdminInventoryViewProps } from './AdminInventoryView.types';
import { adminInventoryViewStyles as styles } from './AdminInventoryView.styles';
import { useAdminInventory } from './useAdminInventory';

export const AdminInventoryView: React.FC<AdminInventoryViewProps> = () => {
  const { products, handleQuickAdd } = useAdminInventory();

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

      <Card sx={styles.card}>
        <TableContainer>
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
                        onClick={() => handleQuickAdd(p.id, p.stockCount, 25)}
                        sx={styles.restockBtn}
                      >
                        +25 units
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
};
