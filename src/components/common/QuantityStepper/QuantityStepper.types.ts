import { BoxProps } from '@mui/material';

export interface QuantityStepperProps extends Omit<BoxProps, 'onChange'> {
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
  size?: 'small' | 'medium';
}

