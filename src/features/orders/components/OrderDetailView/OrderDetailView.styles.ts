import { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

export const headerBoxSx: SxProps<Theme> = {
  mb: 4,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
};

export const titleSx: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontSize: { xs: '1.75rem', sm: '2.25rem' },
  fontWeight: 500,
  mb: 0.5,
};

export const dateSx: SxProps<Theme> = {
  color: 'text.secondary',
};

export const itemsCardSx: SxProps<Theme> = {
  borderRadius: tokens.radii.cardSurface,
  border: '1px solid',
  borderColor: 'divider',
  p: { xs: 2.5, sm: 3.5 },
  backgroundColor: '#FFFFFF',
  mb: 3,
};

export const itemRowSx: SxProps<Theme> = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  py: 1.5,
  borderBottom: '1px solid',
  borderColor: 'divider',
  '&:last-child': { borderBottom: 0 },
};

export const sidebarCardSx: SxProps<Theme> = {
  borderRadius: tokens.radii.cardSurface,
  border: '1px solid',
  borderColor: 'divider',
  p: 3,
  backgroundColor: '#FFFFFF',
};

export const totalRowSx: SxProps<Theme> = {
  display: 'flex',
  justifyContent: 'space-between',
  pt: 1,
  borderTop: '1px solid',
  borderColor: 'divider',
};

