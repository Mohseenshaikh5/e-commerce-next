import { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

export const stepCardSx: SxProps<Theme> = {
  borderRadius: tokens.radii.cardSurface,
  border: '1px solid',
  borderColor: 'divider',
  p: { xs: 2.5, sm: 3.5 },
  mb: 3,
  backgroundColor: '#FFFFFF',
};

export const stepHeaderSx: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  gap: 1.5,
  mb: 2.5,
};

export const stepNumberSx: SxProps<Theme> = {
  width: 28,
  height: 28,
  borderRadius: '50%',
  backgroundColor: 'primary.main',
  color: '#FFFFFF',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontWeight: 700,
  fontSize: '0.875rem',
};

export const stepTitleSx: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontWeight: 600,
  fontSize: '1.375rem',
};

export const inputFieldSx: SxProps<Theme> = {
  '& .MuiOutlinedInput-root': {
    backgroundColor: 'background.default',
    borderRadius: '16px',
  },
};

export const selectFieldSx: SxProps<Theme> = {
  backgroundColor: 'background.default',
  borderRadius: '16px',
  '& .MuiSelect-select': {
    py: 1.1,
  },
};

