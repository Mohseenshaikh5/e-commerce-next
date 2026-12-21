import { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

export const kpiCardSx: SxProps<Theme> = {
  borderRadius: tokens.radii.cardSurface,
  border: '1px solid',
  borderColor: 'divider',
  backgroundColor: '#FFFFFF',
  p: 2.5,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  height: '100%',
};

export const titleSx: SxProps<Theme> = {
  color: 'text.secondary',
  fontSize: '0.8125rem',
  fontWeight: 500,
  display: 'block',
  mb: 1,
};

export const valueSx: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontSize: { xs: '2rem', sm: '2.5rem' },
  fontWeight: 500,
  color: 'text.primary',
  mb: 2,
};

export const actionButtonSx: SxProps<Theme> = {
  p: 0,
  minHeight: 'auto',
  alignSelf: 'flex-start',
  color: 'text.primary',
  fontSize: '0.8125rem',
  fontWeight: 600,
  textDecoration: 'underline',
  textUnderlineOffset: 3,
  '&:hover': {
    backgroundColor: 'transparent',
    color: 'primary.main',
  },
};

