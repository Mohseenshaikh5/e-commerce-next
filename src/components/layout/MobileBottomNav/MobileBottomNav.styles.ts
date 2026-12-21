import type { SxProps, Theme } from '@mui/material';

export const bottomNavPaperStyles: SxProps<Theme> = {
  display: { xs: 'block', md: 'none' },
  position: 'fixed',
  bottom: 0,
  left: 0,
  right: 0,
  zIndex: 1150,
  borderTop: '1px solid',
  borderColor: 'divider',
  backgroundColor: 'rgba(253, 248, 245, 0.96)',
  backdropFilter: 'blur(12px)',
  paddingBottom: 'var(--sai-bottom)',
};

export const bottomNavListStyles: SxProps<Theme> = {
  display: 'grid',
  gridTemplateColumns: 'repeat(5, 1fr)',
  alignItems: 'center',
  height: 60,
  px: 0.5,
};

export const getBottomNavItemStyles = (active: boolean): SxProps<Theme> => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 0.25,
  minHeight: 48,
  minWidth: 44,
  px: 0.5,
  py: 0.5,
  borderRadius: 2,
  border: 'none',
  background: 'transparent',
  cursor: 'pointer',
  textDecoration: 'none',
  color: active ? 'primary.main' : 'text.secondary',
  transition: 'color 0.15s ease, transform 0.12s ease',
  '&:active': {
    transform: 'scale(0.95)',
  },
});

export const bottomNavLabelStyles: SxProps<Theme> = {
  fontSize: '0.6875rem',
  fontWeight: 600,
  lineHeight: 1.1,
  letterSpacing: '0.01em',
};
