import { SxProps, Theme } from '@mui/material';

export const registerContainerSx: SxProps<Theme> = {
  py: { xs: 5, sm: 7 },
};

export const headerBoxSx: SxProps<Theme> = {
  textAlign: 'center',
  mb: 3.5,
};

export const brandTitleSx: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontWeight: 600,
  mb: 1,
};

export const subtitleSx: SxProps<Theme> = {
  color: 'text.secondary',
};
