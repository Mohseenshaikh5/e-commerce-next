import { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

export const containerStyles: SxProps<Theme> = {
  my: { xs: 6, md: 9 },
};

export const leftColumnContentStyles: SxProps<Theme> = {
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
};

export const titleStyles: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontSize: { xs: '1.75rem', sm: '2.25rem' },
  fontWeight: 500,
  color: 'text.primary',
  mb: 1.5,
};

export const descriptionStyles: SxProps<Theme> = {
  color: 'text.secondary',
  mb: 3,
  maxWidth: 480,
};

export const chipsWrapStyles: SxProps<Theme> = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 1.5,
};

export const concernChipStyles: SxProps<Theme> = {
  borderRadius: '999px',
  backgroundColor: '#FFFFFF',
  border: '1px solid',
  borderColor: 'divider',
  py: 2.25,
  px: 1.5,
  fontSize: '0.875rem',
  fontWeight: 500,
  cursor: 'pointer',
  '&:hover': {
    backgroundColor: 'blushSurface',
    borderColor: 'primary.main',
  },
};

export const quizCardStyles: SxProps<Theme> = {
  borderRadius: tokens.radii.cardSurface,
  backgroundColor: '#2A1E1E',
  color: '#FFFFFF',
  border: 'none',
  p: { xs: 3.5, sm: 4 },
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  height: '100%',
  minHeight: 260,
};

export const quizCaptionStyles: SxProps<Theme> = {
  fontWeight: 700,
  letterSpacing: '0.12em',
  color: 'rgba(255, 255, 255, 0.6)',
  display: 'block',
  mb: 1.5,
};

export const quizTitleStyles: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontSize: { xs: '1.5rem', sm: '1.875rem' },
  fontWeight: 500,
  color: '#FFFFFF',
  mb: 1.5,
};

export const quizDescriptionStyles: SxProps<Theme> = {
  color: 'rgba(255, 255, 255, 0.75)',
  lineHeight: 1.6,
  maxWidth: 360,
  mb: 3,
};

export const quizButtonStyles: SxProps<Theme> = {
  borderRadius: '999px',
  backgroundColor: '#FFFFFF',
  color: '#2A1E1E',
  fontWeight: 600,
  alignSelf: 'flex-start',
  px: 3,
  py: 1.25,
  '&:hover': {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
};

