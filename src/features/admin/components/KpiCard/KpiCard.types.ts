import { SxProps, Theme } from '@mui/material';

export interface KpiCardProps {
  title: string;
  value: string | number;
  actionText: string;
  actionHref: string;
  sx?: SxProps<Theme>;
}

