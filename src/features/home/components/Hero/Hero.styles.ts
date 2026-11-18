import { SxProps, Theme } from '@mui/material';

export const rootContainerStyles: SxProps<Theme> = {
  py: { xs: 4, sm: 6, md: 8 },
};

export const badgeStyles: SxProps<Theme> = {
  fontWeight: 700,
  letterSpacing: '0.12em',
  color: 'primary.main',
  display: 'block',
  mb: 2,
  fontSize: '0.8125rem',
};

export const titleStyles: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontSize: { xs: '2.5rem', sm: '3.5rem', md: '4rem' },
  fontWeight: 500,
  lineHeight: 1.12,
  letterSpacing: '-0.025em',
  color: 'text.primary',
  mb: 2.5,
  whiteSpace: 'pre-line',
};

export const descriptionStyles: SxProps<Theme> = {
  color: 'text.secondary',
  fontSize: { xs: '1rem', md: '1.125rem' },
  lineHeight: 1.6,
  mb: 4,
  maxWidth: 480,
};

export const shopBestsellersButtonStyles: SxProps<Theme> = {
  borderRadius: '999px',
  px: 4,
  py: 1.5,
  fontSize: '1rem',
};

export const skinQuizButtonStyles: SxProps<Theme> = {
  borderRadius: '999px',
  px: 3.5,
  py: 1.5,
  fontSize: '1rem',
  borderColor: 'text.primary',
  '&:hover': {
    backgroundColor: 'blushSurface',
  },
};

