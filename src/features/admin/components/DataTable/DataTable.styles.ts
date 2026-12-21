import { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

export const dataTableCardSx: SxProps<Theme> = {
  borderRadius: tokens.radii.cardSurface,
  border: '1px solid',
  borderColor: 'divider',
  backgroundColor: '#FFFFFF',
  p: { xs: 2.5, sm: 3.5 },
};

export const tableHeaderBoxSx: SxProps<Theme> = {
  display: 'flex',
  flexDirection: { xs: 'column', sm: 'row' },
  justifyContent: 'space-between',
  alignItems: { xs: 'flex-start', sm: 'center' },
  gap: 2,
  mb: 3,
};

export const tableTitleSx: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontWeight: 600,
  fontSize: '1.25rem',
};

export const exportButtonSx: SxProps<Theme> = {
  borderRadius: '999px',
  borderColor: 'divider',
  px: 2,
  fontSize: '0.8125rem',
};

export const viewAllButtonSx: SxProps<Theme> = {
  borderRadius: '999px',
  backgroundColor: '#2A1E1E',
  color: '#FFFFFF',
  px: 2,
  fontSize: '0.8125rem',
  '&:hover': { backgroundColor: '#3D2D2D' },
};

export const openDetailsBtnSx: SxProps<Theme> = {
  p: 0,
  minHeight: 'auto',
  fontWeight: 600,
  color: 'text.primary',
  fontSize: '0.8125rem',
  '&:hover': { backgroundColor: 'transparent', color: 'primary.main' },
};

