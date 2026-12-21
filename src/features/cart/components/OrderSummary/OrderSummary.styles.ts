import { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

export const summaryCardSx: SxProps<Theme> = {
  borderRadius: tokens.radii.cardSurface,
  border: '1px solid',
  borderColor: 'divider',
  backgroundColor: '#FFFFFF',
  p: { xs: 2.5, sm: 3 },
};

export const titleSx: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontSize: '1.5rem',
  fontWeight: 600,
  mb: 2.5,
};

export const couponWrapperSx: SxProps<Theme> = {
  mb: 2.5,
};

export const breakdownListSx: SxProps<Theme> = {
  display: 'flex',
  flexDirection: 'column',
  gap: 1.5,
};

export const rowBetweenSx: SxProps<Theme> = {
  display: 'flex',
  justifyContent: 'space-between',
};

export const dividerSx: SxProps<Theme> = {
  my: 2.5,
};

export const totalRowSx: SxProps<Theme> = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'baseline',
  mb: 0.5,
};

export const totalPriceSx: SxProps<Theme> = {
  fontFamily: 'var(--font-dm-sans), sans-serif',
  fontWeight: 700,
  fontSize: '1.75rem',
};

export const inclusiveTaxesSx: SxProps<Theme> = {
  color: 'text.secondary',
  display: 'block',
  mb: 3,
};

export const actionButtonDefaultSx: SxProps<Theme> = {
  py: 1.5,
  fontSize: '1rem',
  borderRadius: '999px',
};

export const deliveryEstimateSx: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  gap: 1,
  mt: 2.5,
  color: 'text.secondary',
};

export const termsNoticeSx: SxProps<Theme> = {
  color: 'text.secondary',
  display: 'block',
  mt: 1.5,
  lineHeight: 1.4,
  fontSize: '0.75rem',
};

