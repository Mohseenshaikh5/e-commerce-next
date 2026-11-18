import { SxProps, Theme } from '@mui/material';

export const cardStyles: SxProps<Theme> = {
  borderRadius: '24px',
  border: '1px solid',
  borderColor: 'divider',
  backgroundColor: '#FFFFFF',
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: '0 12px 30px rgba(42, 30, 30, 0.08)',
  },
};

export const mediaBoxStyles: SxProps<Theme> = {
  position: 'relative',
  height: 240,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  p: 0,
  overflow: 'hidden',
  textDecoration: 'none',
};

export const badgeChipStyles: SxProps<Theme> = {
  position: 'absolute',
  top: 14,
  left: 14,
  zIndex: 2,
  backgroundColor: '#FFFFFF',
  color: 'text.primary',
  fontWeight: 600,
  fontSize: '0.75rem',
  height: 26,
  borderRadius: '999px',
  boxShadow: '0 2px 8px rgba(42, 30, 30, 0.08)',
};

export const getWishlistButtonStyles = (active: boolean): SxProps<Theme> => ({
  position: 'absolute',
  top: 10,
  right: 10,
  zIndex: 2,
  backgroundColor: '#FFFFFF',
  minWidth: 36,
  minHeight: 36,
  boxShadow: '0 2px 8px rgba(42, 30, 30, 0.08)',
  color: active ? 'primary.main' : 'text.primary',
  '&:hover': {
    backgroundColor: '#FFFFFF',
    color: 'primary.main',
  },
});

export const imageOuterStyles: SxProps<Theme> = {
  position: 'relative',
  width: '100%',
  height: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  p: 0,
};

export const imageInnerHoverStyles: SxProps<Theme> = {
  position: 'relative',
  width: '100%',
  height: '100%',
  transition: 'transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
  '&:hover': {
    transform: 'scale(1.05)',
  },
};

export const cardContentStyles: SxProps<Theme> = {
  p: 2.5,
  flexGrow: 1,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
};

export const detailsBoxStyles: SxProps<Theme> = {
  mb: 2,
};

export const productTitleStyles: SxProps<Theme> = {
  fontWeight: 600,
  fontSize: '1rem',
  lineHeight: 1.35,
  mb: 0.5,
  '&:hover': { color: 'primary.main' },
};

export const productSubtitleStyles: SxProps<Theme> = {
  color: 'text.secondary',
  fontSize: '0.8125rem',
  mb: 1.25,
};

export const addToBagButtonStyles: SxProps<Theme> = {
  borderRadius: '999px',
  borderColor: 'divider',
  color: 'text.primary',
  fontWeight: 600,
  py: 1,
  '&:hover': {
    borderColor: 'text.primary',
    backgroundColor: 'blushSurface',
  },
};

