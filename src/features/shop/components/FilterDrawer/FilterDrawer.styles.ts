import { SxProps, Theme } from '@mui/material';

export const paperStyles: SxProps<Theme> = {
  width: 320,
  maxWidth: '85vw',
  backgroundColor: 'background.default',
  p: 3,
};

export const headerRowStyles: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  mb: 2,
};

export const titleStyles: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontWeight: 600,
};

export const scrollBoxStyles: SxProps<Theme> = {
  overflowY: 'auto',
};

