import type { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

export const rootSx: SxProps<Theme> = {
  maxWidth: 1280,
  mx: 'auto',
};

export const headerRowSx: SxProps<Theme> = {
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'space-between',
  alignItems: { xs: 'flex-start', sm: 'center' },
  gap: 2,
  mb: 3.5,
};

export const titleSx: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontWeight: 500,
  fontSize: { xs: '1.875rem', sm: '2.5rem' },
};

export const addBtnSx: SxProps<Theme> = {
  borderRadius: '999px',
  px: 3,
  minHeight: 44,
  fontWeight: 600,
};

export const tableCardSx: SxProps<Theme> = {
  borderRadius: tokens.radii.cardSurface,
  border: '1px solid',
  borderColor: 'divider',
  backgroundColor: '#FFFFFF',
  overflow: 'hidden',
};

export const thumbnailBoxSx: SxProps<Theme> = {
  width: 72,
  height: 52,
  borderRadius: 2,
  backgroundColor: 'blushSurface',
  position: 'relative',
  overflow: 'hidden',
  flexShrink: 0,
  border: '1px solid',
  borderColor: 'divider',
};
