import { SxProps, Theme } from '@mui/material';

export interface SalesPoint {
  day: string;
  revenue: number;
  label: string;
}

export interface SalesChartProps {
  data?: SalesPoint[];
  sx?: SxProps<Theme>;
}
