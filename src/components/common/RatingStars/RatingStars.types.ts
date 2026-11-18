import { BoxProps } from '@mui/material';

export interface RatingStarsProps extends BoxProps {
  value: number;
  max?: number;
  count?: number;
  size?: 'small' | 'medium';
  showCount?: boolean;
}

