import { SxProps, Theme } from '@mui/material';

export interface FreeShippingBarProps {
  subtotal: number;
  freeShippingThreshold: number;
  amountNeededForFreeShipping: number;
  hasFreeShipping: boolean;
  progress?: number;
  sx?: SxProps<Theme>;
}

