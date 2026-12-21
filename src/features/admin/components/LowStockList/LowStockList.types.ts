import { SxProps, Theme } from '@mui/material';

export interface LowStockItem {
  id: string;
  name: string;
  subtitle: string;
  leftCount: number;
}

export interface LowStockListProps {
  initialItems?: LowStockItem[];
  sx?: SxProps<Theme>;
}

