import { SxProps, Theme } from '@mui/material';
import { Order } from '@/types/order';

export interface DataTableProps {
  orders: Order[];
  title?: string;
  showActions?: boolean;
  sx?: SxProps<Theme>;
}
