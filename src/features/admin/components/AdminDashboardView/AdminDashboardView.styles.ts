import { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

export const dashboardWrapperSx: SxProps<Theme> = {
  maxWidth: 1280,
  mx: 'auto',
};

export const topHeaderSx: SxProps<Theme> = {
  display: 'flex',
  flexDirection: { xs: 'column', sm: 'row' },
  justifyContent: 'space-between',
  alignItems: { xs: 'flex-start', sm: 'center' },
  gap: 2,
  mb: 4,
};

export const titleSx: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontWeight: 500,
  fontSize: { xs: '2rem', sm: '2.5rem' },
};

export const sampleDataChipSx: SxProps<Theme> = {
  backgroundColor: '#F3E1DC',
  color: '#2A1E1E',
  fontWeight: 600,
  borderRadius: '999px',
};

export const periodSelectSx: SxProps<Theme> = {
  borderRadius: '999px',
  backgroundColor: '#FFFFFF',
  fontSize: '0.875rem',
  minWidth: 120,
};

export const addProductBtnSx: SxProps<Theme> = {
  borderRadius: '999px',
  px: 3,
  py: 1,
  fontWeight: 600,
};

export const quickActionsCardSx: SxProps<Theme> = {
  borderRadius: tokens.radii.cardSurface,
  border: '1px solid',
  borderColor: 'divider',
  backgroundColor: '#FFFFFF',
  p: { xs: 2.5, sm: 3.5 },
  height: '100%',
};

export const actionBtnSx: SxProps<Theme> = {
  borderRadius: '999px',
  borderColor: 'divider',
  py: 1.25,
  fontSize: '0.875rem',
};

