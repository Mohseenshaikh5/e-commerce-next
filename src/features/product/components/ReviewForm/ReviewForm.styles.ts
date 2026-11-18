import { SxProps, Theme } from '@mui/material';

export const dialogPaperStyles: SxProps<Theme> = {
  borderRadius: 4,
  p: { xs: 1, sm: 2 },
};

export const titleStyles: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontWeight: 600,
};

export const contentStyles: SxProps<Theme> = {
  display: 'flex',
  flexDirection: 'column',
  gap: 2.5,
};

export const actionsStyles: SxProps<Theme> = {
  px: 3,
  pb: 2.5,
};

export const submitButtonStyles: SxProps<Theme> = {
  px: 3,
};

