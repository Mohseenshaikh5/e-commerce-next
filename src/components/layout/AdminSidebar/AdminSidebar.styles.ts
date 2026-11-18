import { SxProps, Theme } from '@mui/material';

export const rootSidebarStyles: SxProps<Theme> = {
  width: 240,
  flexShrink: 0,
  backgroundColor: '#2A1E1E',
  color: '#FFFFFF',
  display: 'flex',
  flexDirection: 'column',
  minHeight: '100vh',
  p: 2.5,
};

export const brandContainerStyles: SxProps<Theme> = {
  mb: 4,
  px: 1,
};

export const brandTitleStyles: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontWeight: 600,
  fontSize: '1.75rem',
  color: '#FFFFFF',
  lineHeight: 1,
};

export const brandCaptionStyles: SxProps<Theme> = {
  color: 'rgba(255, 255, 255, 0.5)',
  letterSpacing: '0.12em',
  fontWeight: 700,
  display: 'block',
  mt: 0.5,
};

export const navListStyles: SxProps<Theme> = {
  flexGrow: 1,
};

export const getNavItemButtonStyles = (isActive: boolean): SxProps<Theme> => ({
  borderRadius: '12px',
  mb: 0.75,
  px: 2,
  py: 1,
  backgroundColor: isActive ? '#FFFFFF' : 'transparent',
  color: isActive ? '#2A1E1E' : 'rgba(255, 255, 255, 0.85)',
  fontWeight: isActive ? 600 : 400,
  '&:hover': {
    backgroundColor: isActive ? '#FFFFFF' : 'rgba(255, 255, 255, 0.08)',
    color: isActive ? '#2A1E1E' : '#FFFFFF',
  },
});

export const getNavItemIconStyles = (isActive: boolean): SxProps<Theme> => ({
  minWidth: 32,
  color: isActive ? '#2A1E1E' : 'inherit',
});

export const getNavItemTextProps = (isActive: boolean) => ({
  fontSize: '0.875rem',
  color: isActive ? '#2A1E1E' : '#FFFFFF',
  fontWeight: isActive ? 600 : 500,
});

export const dividerStyles: SxProps<Theme> = {
  my: 2,
  borderColor: 'rgba(255, 255, 255, 0.12)',
};

export const backContainerStyles: SxProps<Theme> = {
  px: 1,
  pb: 1,
};

export const backLinkSx: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  gap: 1,
  color: 'rgba(255, 255, 255, 0.7)',
  textDecoration: 'none',
  fontSize: '0.875rem',
  padding: '8px 12px',
  borderRadius: '8px',
  '&:hover': {
    color: '#FFFFFF',
  },
};

