import { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

export const containerStyles: SxProps<Theme> = {
  mt: 8,
};

export const headerRowStyles: SxProps<Theme> = {
  display: 'flex',
  flexDirection: { xs: 'column', sm: 'row' },
  justifyContent: 'space-between',
  alignItems: { xs: 'flex-start', sm: 'center' },
  gap: 2,
  mb: 4,
};

export const titleStyles: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontSize: { xs: '1.75rem', sm: '2rem' },
  fontWeight: 600,
  mb: 0.5,
};

export const writeReviewButtonStyles: SxProps<Theme> = {
  borderRadius: '999px',
  px: 3,
  py: 1,
  fontWeight: 600,
  borderColor: 'divider',
  '&:hover': {
    borderColor: 'text.primary',
    backgroundColor: 'blushSurface',
  },
};

export const reviewCardStyles: SxProps<Theme> = {
  borderRadius: tokens.radii.cardSurface,
  border: '1px solid',
  borderColor: 'divider',
  p: { xs: 2.5, sm: 3 },
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
};

export const verifiedChipStyles: SxProps<Theme> = {
  height: 22,
  fontSize: '0.7rem',
  backgroundColor: 'rgba(76, 102, 87, 0.08)',
  color: 'success.main',
  fontWeight: 600,
  borderRadius: '999px',
};

