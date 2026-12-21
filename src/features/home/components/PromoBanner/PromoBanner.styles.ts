import { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

export const bannerCardStyles: SxProps<Theme> = {
  my: { xs: 5, md: 8 },
  borderRadius: tokens.radii.cardSurface,
  backgroundColor: 'primary.main',
  color: '#FFFFFF',
  border: 'none',
  p: { xs: 3, sm: 5, md: 6 },
  display: 'flex',
  flexDirection: { xs: 'column', md: 'row' },
  alignItems: { xs: 'flex-start', md: 'center' },
  justifyContent: 'space-between',
  gap: 3,
};

export const captionStyles: SxProps<Theme> = {
  fontWeight: 700,
  letterSpacing: '0.12em',
  color: 'rgba(255, 255, 255, 0.7)',
  display: 'block',
  mb: 1.5,
};

export const headlineStyles: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontSize: { xs: '1.75rem', sm: '2.5rem' },
  fontWeight: 500,
  color: '#FFFFFF',
  mb: 1.5,
};

export const subtextStyles: SxProps<Theme> = {
  color: 'rgba(255, 255, 255, 0.85)',
  fontSize: '1rem',
};

export const codeBoxStyles: SxProps<Theme> = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 1.5,
  border: '2px dashed rgba(255, 255, 255, 0.65)',
  borderRadius: '16px',
  px: 3,
  py: 1.25,
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  '&:hover': {
    borderColor: '#FFFFFF',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
};

export const codeTextStyles: SxProps<Theme> = {
  fontFamily: 'monospace',
  fontWeight: 700,
  letterSpacing: '0.1em',
  color: '#FFFFFF',
};

export const startShoppingButtonStyles: SxProps<Theme> = {
  borderRadius: '999px',
  backgroundColor: '#FFFFFF',
  color: 'primary.main',
  fontWeight: 600,
  px: 4,
  py: 1.25,
  '&:hover': {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
};

