import { SxProps, Theme } from '@mui/material';
import * as React from 'react';

export interface OrderSummaryProps {
  showCouponInput?: boolean;
  actionButton?: React.ReactNode;
  sx?: SxProps<Theme>;
}

