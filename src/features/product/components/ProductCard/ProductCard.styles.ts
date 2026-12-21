import { SxProps, Theme } from '@mui/material';

export const cardStyles: SxProps<Theme> = {
  borderRadius: { xs: '16px', sm: '24px' },
  border: '1px solid',
  borderColor: 'divider',
  backgroundColor: '#FFFFFF',
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  overflow: 'hidden',
  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: '0 12px 30px rgba(42, 30, 30, 0.08)',
  },
};

export const mediaBoxStyles: SxProps<Theme> = {
  position: 'relative',
  height: { xs: 164, sm: 210, md: 240 },
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  p: 0,
  overflow: 'hidden',
  textDecoration: 'none',
  backgroundColor: '#FCF8F6',
};

export const badgeChipStyles: SxProps<Theme> = {
  position: 'absolute',
  top: { xs: 8, sm: 14 },
  left: { xs: 8, sm: 14 },
  zIndex: 2,
  backgroundColor: '#FFFFFF',
  color: 'text.primary',
  fontWeight: 600,
  fontSize: { xs: '0.6875rem', sm: '0.75rem' },
  height: { xs: 22, sm: 26 },
  borderRadius: '999px',
  boxShadow: '0 2px 8px rgba(42, 30, 30, 0.08)',
};

export const getWishlistButtonStyles = (active: boolean): SxProps<Theme> => ({
  position: 'absolute',
  top: { xs: 6, sm: 10 },
  right: { xs: 6, sm: 10 },
  zIndex: 2,
  backgroundColor: 'rgba(255, 255, 255, 0.92)',
  minWidth: 40,
  minHeight: 40,
  width: 40,
  height: 40,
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
  p: { xs: 1.5, sm: 2.25 },
  '&:last-child': { pb: { xs: 1.5, sm: 2.25 } },
  flexGrow: 1,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
};

export const detailsBoxStyles: SxProps<Theme> = {
  mb: { xs: 1.5, sm: 2 },
};

export const productTitleStyles: SxProps<Theme> = {
  fontWeight: 600,
  fontSize: { xs: '0.875rem', sm: '1rem' },
  lineHeight: 1.3,
  mb: 0.5,
  display: '-webkit-box',
  WebkitLineClamp: 2,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
  '&:hover': { color: 'primary.main' },
};

export const productSubtitleStyles: SxProps<Theme> = {
  color: 'text.secondary',
  fontSize: { xs: '0.75rem', sm: '0.8125rem' },
  mb: { xs: 1, sm: 1.25 },
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

export const addToBagButtonStyles: SxProps<Theme> = {
  borderRadius: '999px',
  borderColor: 'divider',
  color: 'text.primary',
  fontWeight: 600,
  fontSize: { xs: '0.8125rem', sm: '0.875rem' },
  minHeight: 40,
  py: { xs: 0.75, sm: 1 },
  px: { xs: 1, sm: 2 },
  '&:hover': {
    borderColor: 'text.primary',
    backgroundColor: 'blushSurface',
  },
};

