import { SxProps, Theme } from '@mui/material';

export const paperSx: SxProps<Theme> = {
  borderRadius: 4,
  p: 1,
  maxWidth: 420,
};

export const titleSx: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontWeight: 600,
};

export const messageSx: SxProps<Theme> = {
  color: 'text.secondary',
};

export const actionsSx: SxProps<Theme> = {
  px: 3,
  pb: 2,
};

