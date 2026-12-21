import { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

export const checkoutWrapperSx: SxProps<Theme> = {
  minHeight: '100vh',
  backgroundColor: 'background.default',
  pb: { xs: 'calc(32px + var(--sai-bottom))', md: 8 },
};

export const headerBarSx: SxProps<Theme> = {
  borderBottom: '1px solid',
  borderColor: 'divider',
  backgroundColor: '#FFFFFF',
  py: { xs: 1.5, sm: 2 },
};

export const headerFlexSx: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 1,
};

export const brandTitleSx: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontWeight: 600,
  fontSize: { xs: '1.375rem', sm: '1.75rem' },
};

export const secureBadgeSx: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  gap: 0.75,
  color: 'text.secondary',
};

export const continueLinkStyles: React.CSSProperties = {
  textDecoration: 'none',
  color: '#6B5A57',
  fontSize: '0.8125rem',
  fontWeight: 600,
  whiteSpace: 'nowrap',
};

export const pageTitleSx: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontWeight: 500,
  fontSize: { xs: '2rem', sm: '2.5rem' },
  mb: 4,
};

export const placeholderSx: SxProps<Theme> = {
  minHeight: 400,
};

export const bagCardSx: SxProps<Theme> = {
  borderRadius: tokens.radii.cardSurface,
  border: '1px solid',
  borderColor: 'divider',
  p: { xs: 2.5, sm: 3.5 },
  mb: 3,
  backgroundColor: '#FFFFFF',
};

export const bagHeaderSx: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  mb: 2,
};

export const bagNumberSx: SxProps<Theme> = {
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

export const bagTitleSx: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontWeight: 600,
  fontSize: '1.375rem',
};

export const summaryStickySx: SxProps<Theme> = {
  position: { lg: 'sticky' },
  top: 32,
};

export const submitButtonSx: SxProps<Theme> = {
  py: 1.6,
  borderRadius: '999px',
  fontSize: '1.0625rem',
  fontWeight: 600,
};

