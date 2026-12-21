import { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

export const stepCardSx: SxProps<Theme> = {
  borderRadius: tokens.radii.cardSurface,
  border: '1px solid',
  borderColor: 'divider',
  p: { xs: 2.5, sm: 3.5 },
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

export const getPaymentOptionSx = (isSelected: boolean): SxProps<Theme> => ({
  borderRadius: '16px',
  border: '1px solid',
  borderColor: isSelected ? 'text.primary' : 'divider',
  backgroundColor: isSelected ? '#FFFFFF' : 'background.default',
  p: 2,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'flex-start',
  gap: 1.5,
  transition: 'all 0.15s ease',
  boxShadow: isSelected ? '0 4px 12px rgba(42, 30, 30, 0.05)' : 'none',
  '&:hover': {
    borderColor: 'text.primary',
  },
});

export const optionDetailSx: SxProps<Theme> = {
  color: 'text.secondary',
  display: 'block',
  mt: 1,
  p: 1.25,
  backgroundColor: 'blushSurface',
  borderRadius: '8px',
};

