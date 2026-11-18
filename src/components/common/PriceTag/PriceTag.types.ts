import { BoxProps } from '@mui/material';

export interface PriceTagProps extends BoxProps {
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  showDiscount?: boolean;
  size?: 'small' | 'medium' | 'large';
}

