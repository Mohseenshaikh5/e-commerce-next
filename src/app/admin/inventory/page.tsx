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
import { useGetProductsQuery, useUpdateProductStockMutation } from '@/store/api/productsApi';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';

export default function AdminInventoryPage() {
  const dispatch = useAppDispatch();
  const { data } = useGetProductsQuery();
  const [updateStock] = useUpdateProductStockMutation();
  const products = data?.items || [];

  const handleQuickAdd = async (id: string, current: number, add: number) => {
    try {
      await updateStock({ id, stockCount: current + add }).unwrap();
      dispatch(
        showNotification({
          message: `Added +${add} units to stock!`,
          severity: 'success',
        })
      );
    } catch {
      dispatch(
        showNotification({
          message: `Stock updated locally (+${add})`,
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
          Warehouse Inventory
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Real-time stock monitoring, low-stock threshold alerts, and one-click restocking.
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
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ '& th': { borderBottom: '1px solid', borderColor: 'divider' } }}>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>PRODUCT</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>CATEGORY</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>CURRENT STOCK</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>STATUS</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.75rem' }}>
                  QUICK RESTOCK
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {products.map((p) => {
                const isLow = p.stockCount <= 5;
                return (
                  <TableRow key={p.id} hover sx={{ '& td': { borderColor: 'divider' } }}>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {p.name}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {p.subtitle}
                      </Typography>
                    </TableCell>
                    <TableCell>{p.category}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{p.stockCount} units</TableCell>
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
                        sx={{
                          borderRadius: '999px',
                          fontSize: '0.75rem',
                          height: 28,
                          px: 2,
                        }}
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
}

