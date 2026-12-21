import { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

export const containerStyles: SxProps<Theme> = {
  my: { xs: 5, md: 8 },
};

export const getTileCardStyles = (backgroundColor: string): SxProps<Theme> => ({
  borderRadius: tokens.radii.cardSurface,
  backgroundColor,
  border: 'none',
  height: { xs: 180, sm: 210 },
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'space-between',
  p: { xs: 2, sm: 2.5 },
  textDecoration: 'none',
  color: 'inherit',
  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: '0 10px 24px rgba(42, 30, 30, 0.08)',
  },
});

export const titleStyles: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontSize: { xs: '1.0625rem', sm: '1.25rem' },
  fontWeight: 500,
  color: 'text.primary',
  textAlign: 'center',
};

export const illustrationWrapperStyles: SxProps<Theme> = {
  flexGrow: 1,
  display: 'flex',
  alignItems: 'center',
};

