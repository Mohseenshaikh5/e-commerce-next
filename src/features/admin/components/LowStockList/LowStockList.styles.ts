import { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

export const lowStockCardSx: SxProps<Theme> = {
  borderRadius: tokens.radii.cardSurface,
  border: '1px solid',
  borderColor: 'divider',
  backgroundColor: '#FFFFFF',
  p: { xs: 2.5, sm: 3.5 },
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
};

export const titleSx: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontWeight: 600,
  fontSize: '1.25rem',
  mb: 3,
};

export const itemRowSx: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 2,
};

export const itemNameSx: SxProps<Theme> = {
  fontWeight: 600,
  fontSize: '0.9375rem',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
};

export const stockChipSx: SxProps<Theme> = {
  backgroundColor: '#FBEBC8',
  color: '#8A5A00',
  fontWeight: 600,
  fontSize: '0.75rem',
  height: 24,
};

export const restockBtnSx: SxProps<Theme> = {
  borderRadius: '999px',
  px: 2,
  py: 0.5,
  minHeight: 32,
  fontSize: '0.8125rem',
  borderColor: 'divider',
};

