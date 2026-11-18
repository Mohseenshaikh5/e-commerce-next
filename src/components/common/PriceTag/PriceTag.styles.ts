import { SxProps, Theme } from '@mui/material';

export const containerSx: SxProps<Theme> = {
  display: 'inline-flex',
  alignItems: 'baseline',
  gap: 1,
};

export const currentPriceSx = (fontSize: string): SxProps<Theme> => ({
  fontWeight: 700,
  color: 'text.primary',
  fontSize,
});

export const originalPriceSx = (fontSize: string): SxProps<Theme> => ({
  color: 'text.secondary',
  textDecoration: 'line-through',
  fontSize,
});

export const discountChipSx: SxProps<Theme> = {
  height: 20,
  fontSize: '0.6875rem',
  fontWeight: 700,
  backgroundColor: '#E0ECE3',
  color: '#4C6657',
};

export const priceSizes = {
  small: { price: '0.9375rem', orig: '0.8125rem' },
  medium: { price: '1.0625rem', orig: '0.875rem' },
  large: { price: '1.5rem', orig: '1.125rem' },
};

