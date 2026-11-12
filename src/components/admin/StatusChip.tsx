'use client';

import * as React from 'react';
import { Chip, ChipProps } from '@mui/material';
import { OrderStatus } from '@/types/order';
import { tokens } from '@/theme/tokens';

interface StatusChipProps extends Omit<ChipProps, 'color'> {
  status: OrderStatus | string;
}

export const StatusChip = React.memo(function StatusChip({ status, sx, ...props }: StatusChipProps) {
  const getStatusStyle = () => {
    switch (status) {
      case 'Pending':
        return {
          backgroundColor: tokens.status.pending.bg,
          color: tokens.status.pending.text,
        };
      case 'Shipped':
        return {
          backgroundColor: tokens.status.shipped.bg,
          color: tokens.status.shipped.text,
        };
      case 'Delivered':
        return {
          backgroundColor: tokens.status.delivered.bg,
          color: tokens.status.delivered.text,
        };
      case 'Cancelled':
        return {
          backgroundColor: tokens.status.cancelled.bg,
          color: tokens.status.cancelled.text,
        };
      default:
        return {
          backgroundColor: '#F3E1DC',
          color: '#2A1E1E',
        };
    }
  };

  const style = getStatusStyle();

  return (
    <Chip
      label={status}
      size="small"
      sx={{
        borderRadius: '999px',
        fontWeight: 600,
        fontSize: '0.75rem',
        height: 24,
        px: 0.5,
        ...style,
        ...sx,
      }}
      {...props}
    />
  );
});

