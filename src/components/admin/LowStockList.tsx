'use client';

import * as React from 'react';
import {
  Card,
  Box,
  Typography,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@mui/material';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';

interface LowStockItem {
  id: string;
  name: string;
  subtitle: string;
  leftCount: number;
}

const initialItems: LowStockItem[] = [
  {
    id: 'prod-1',
    name: 'Velvet Matte Lipstick',
    subtitle: 'Shade: Brick Red',
    leftCount: 4,
  },
  {
    id: 'prod-9',
    name: 'Retinol Night Serum',
    subtitle: '30 ml',
    leftCount: 3,
  },
  {
    id: 'prod-3',
    name: 'Hydra Gel Moisturiser',
    subtitle: '50 g',
    leftCount: 5,
  },
  {
    id: 'prod-6',
    name: 'Rose Cream Blush',
    subtitle: 'Shade: Coral',
    leftCount: 2,
  },
];

export function LowStockList() {
  const dispatch = useAppDispatch();
  const [items, setItems] = React.useState<LowStockItem[]>(initialItems);
  const [restockItem, setRestockItem] = React.useState<LowStockItem | null>(null);
  const [unitsToAdd, setUnitsToAdd] = React.useState('25');

  const handleOpenRestock = (item: LowStockItem) => {
    setRestockItem(item);
    setUnitsToAdd('25');
  };

  const handleConfirmRestock = () => {
    if (!restockItem) return;
    const added = parseInt(unitsToAdd, 10) || 0;
    setItems((prev) =>
      prev.map((i) =>
        i.id === restockItem.id ? { ...i, leftCount: i.leftCount + added } : i
      )
    );
    dispatch(
      showNotification({
        message: `Restocked ${added} units for ${restockItem.name}!`,
        severity: 'success',
      })
    );
    setRestockItem(null);
  };

  return (
    <Card
      sx={{
        borderRadius: '24px',
        border: '1px solid',
        borderColor: 'divider',
        backgroundColor: '#FFFFFF',
        p: { xs: 2.5, sm: 3.5 },
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Typography
        variant="h5"
        sx={{
          fontFamily: 'var(--font-fraunces), serif',
          fontWeight: 600,
          fontSize: '1.25rem',
          mb: 3,
        }}
      >
        Low stock
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, flexGrow: 1 }}>
        {items.map((item) => (
          <Box
            key={item.name + item.subtitle}
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Box sx={{ minWidth: 0, flexGrow: 1 }}>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 600,
                  fontSize: '0.9375rem',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {item.name}
              </Typography>
              <Typography
                variant="caption"
                sx={{ color: 'text.secondary', display: 'block' }}
              >
                {item.subtitle}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexShrink: 0 }}>
              <Chip
                label={`${item.leftCount} left`}
                size="small"
                sx={{
                  backgroundColor: '#FBEBC8',
                  color: '#8A5A00',
                  fontWeight: 600,
                  fontSize: '0.75rem',
                  height: 24,
                }}
              />

              <Button
                variant="outlined"
                color="secondary"
                size="small"
                onClick={() => handleOpenRestock(item)}
                sx={{
                  borderRadius: '999px',
                  px: 2,
                  py: 0.5,
                  minHeight: 32,
                  fontSize: '0.8125rem',
                  borderColor: 'divider',
                }}
              >
                Restock
              </Button>
            </Box>
          </Box>
        ))}
      </Box>

      {/* Restock dialog */}
      <Dialog
        open={Boolean(restockItem)}
        onClose={() => setRestockItem(null)}
        PaperProps={{ sx: { borderRadius: 4, p: 1 } }}
      >
        <DialogTitle sx={{ fontFamily: 'var(--font-fraunces), serif' }}>
          Restock Inventory
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary' }}>
            Adding fresh warehouse stock for <strong>{restockItem?.name}</strong> (
            {restockItem?.subtitle}).
          </Typography>
          <TextField
            label="Units to add"
            type="number"
            value={unitsToAdd}
            onChange={(e) => setUnitsToAdd(e.target.value)}
            fullWidth
            size="small"
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setRestockItem(null)} color="inherit">
            Cancel
          </Button>
          <Button onClick={handleConfirmRestock} variant="contained" color="primary">
            Confirm Restock
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
}

