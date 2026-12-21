import { ChipProps } from '@mui/material';
import { OrderStatus } from '@/types/order';

export interface StatusChipProps extends Omit<ChipProps, 'color'> {
  status: OrderStatus | string;
}

