import { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

export const containerSx: SxProps<Theme> = {
  py: { xs: 6, md: 9 },
};

export const heroBoxSx: SxProps<Theme> = {
  textAlign: 'center',
  mb: 5,
};

export const iconCircleSx: SxProps<Theme> = {
  width: 72,
  height: 72,
  borderRadius: '50%',
  backgroundColor: 'rgba(76, 102, 87, 0.12)',
  color: 'success.main',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  mx: 'auto',
  mb: 2.5,
};

export const titleSx: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontWeight: 600,
  fontSize: { xs: '2rem', sm: '2.5rem' },
  mb: 1,
};

export const descriptionSx: SxProps<Theme> = {
  color: 'text.secondary',
  maxWidth: 480,
  mx: 'auto',
};

export const orderCardSx: SxProps<Theme> = {
  borderRadius: tokens.radii.cardSurface,
  border: '1px solid',
  borderColor: 'divider',
  p: { xs: 3, sm: 4 },
  backgroundColor: '#FFFFFF',
  mb: 4,
};

export const actionsBoxSx: SxProps<Theme> = {
  display: 'flex',
  justifyContent: 'center',
  gap: 2,
};

export const continueBtnSx: SxProps<Theme> = {
  borderRadius: '999px',
  px: 4,
  py: 1.25,
};

export const ordersBtnSx: SxProps<Theme> = {
  borderRadius: '999px',
  px: 4,
  py: 1.25,
  borderColor: 'divider',
};

