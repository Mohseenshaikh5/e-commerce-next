import { SxProps, Theme } from '@mui/material';

export const headerBoxSx: SxProps<Theme> = {
  mb: 4,
};

export const titleSx: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontSize: { xs: '2rem', sm: '2.5rem' },
  fontWeight: 500,
  mb: 1,
};

export const descriptionSx: SxProps<Theme> = {
  color: 'text.secondary',
};

export const placeholderSx: SxProps<Theme> = {
  minHeight: 300,
};

