import { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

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

export const ordersListSx: SxProps<Theme> = {
  display: 'flex',
  flexDirection: 'column',
  gap: 3,
};

export const orderCardSx: SxProps<Theme> = {
  borderRadius: tokens.radii.cardSurface,
  border: '1px solid',
  borderColor: 'divider',
  p: { xs: 2.5, sm: 3.5 },
  backgroundColor: '#FFFFFF',
};

export const orderHeaderSx: SxProps<Theme> = {
  display: 'flex',
  flexDirection: { xs: 'column', sm: 'row' },
  justifyContent: 'space-between',
  alignItems: { xs: 'flex-start', sm: 'center' },
  gap: 1.5,
  mb: 2,
};

export const orderActionsSx: SxProps<Theme> = {
  display: 'flex',
  justifyContent: { xs: 'stretch', sm: 'flex-end' },
  gap: 1.5,
};

export const detailsBtnSx: SxProps<Theme> = {
  borderRadius: '999px',
  px: 2.5,
  minHeight: 42,
  width: { xs: '100%', sm: 'auto' },
};

