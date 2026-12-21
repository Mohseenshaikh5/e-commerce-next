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
import { ActionButton } from '@/components/common';
import { LowStockListProps } from './LowStockList.types';
import { useLowStockList } from './useLowStockList';
import {
  lowStockCardSx,
  titleSx,
  itemRowSx,
  itemNameSx,
  stockChipSx,
  restockBtnSx,
} from './LowStockList.styles';

export const LowStockList = React.memo(function LowStockList({
  initialItems,
  sx,
}: LowStockListProps) {
  const {
    items,
    restockItem,
    unitsToAdd,
    setUnitsToAdd,
    isRestocking,
    handleOpenRestock,
    handleCloseRestock,
    handleConfirmRestock,
  } = useLowStockList(initialItems);

  return (
    <Card sx={[lowStockCardSx, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Typography variant="h5" sx={titleSx}>
        Low stock
      </Typography>

      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 2.5,
          flexGrow: 1,
        }}
      >
        {items.map((item) => (
          <Box key={item.name + item.subtitle} sx={itemRowSx}>
            <Box sx={{ minWidth: 0, flexGrow: 1 }}>
              <Typography variant="body2" sx={itemNameSx}>
                {item.name}
              </Typography>
              <Typography
                variant="caption"
                sx={{ color: 'text.secondary', display: 'block' }}
              >
                {item.subtitle}
              </Typography>
            </Box>

            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                flexShrink: 0,
              }}
            >
              <Chip
                label={`${item.leftCount} left`}
                size="small"
                sx={stockChipSx}
              />

              <Button
                variant="outlined"
                color="secondary"
                size="small"
                onClick={() => handleOpenRestock(item)}
                sx={restockBtnSx}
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
        onClose={handleCloseRestock}
        PaperProps={{ sx: { borderRadius: 4, p: 1 } }}
      >
        <DialogTitle sx={{ fontFamily: 'var(--font-fraunces), serif' }}>
          Restock Inventory
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary' }}>
            Adding fresh warehouse stock for <strong>{restockItem?.name}</strong>{' '}
            ({restockItem?.subtitle}).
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
          <Button onClick={handleCloseRestock} color="inherit" disabled={isRestocking}>
            Cancel
          </Button>
          <ActionButton
            onClick={handleConfirmRestock}
            loading={isRestocking}
            variant="contained"
            color="primary"
          >
            Confirm Restock
          </ActionButton>
        </DialogActions>
      </Dialog>
    </Card>
  );
});

