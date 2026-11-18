import { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';
import { OrderStatus } from '@/types/order';

export const chipBaseSx: SxProps<Theme> = {
  borderRadius: '999px',
  fontWeight: 600,
  fontSize: '0.75rem',
  height: 24,
  px: 0.5,
};

export const getStatusStyle = (status: OrderStatus | string) => {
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
