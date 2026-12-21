import { SxProps, Theme } from '@mui/material';

export const rootStyles: SxProps<Theme> = {
  width: '100%',
};

export const getMainCanvasStyles = (backgroundColor: string): SxProps<Theme> => ({
  width: '100%',
  aspectRatio: '1 / 1',
  borderRadius: { xs: 4, md: 5 },
  backgroundColor,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  p: { xs: 3, sm: 5 },
  transition: 'background-color 0.3s ease',
  position: 'relative',
  overflow: 'hidden',
});

export const imageDropShadowStyles: SxProps<Theme> = {
  position: 'relative',
  width: '85%',
  height: '85%',
  filter: 'drop-shadow(0 20px 30px rgba(42, 30, 30, 0.12))',
  transition: 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
  '&:hover': {
    transform: 'scale(1.05)',
  },
};

export const illustrationFilterStyles: SxProps<Theme> = {
  filter: 'drop-shadow(0 16px 32px rgba(42, 30, 30, 0.12))',
};

export const zoomHintBadgeStyles: SxProps<Theme> = {
  position: 'absolute',
  bottom: 12,
  right: 12,
  zIndex: 2,
  backgroundColor: 'rgba(255, 255, 255, 0.9)',
  color: 'text.primary',
  borderRadius: '999px',
  width: 40,
  height: 40,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxShadow: '0 2px 8px rgba(42, 30, 30, 0.12)',
};

export const thumbnailStripStyles: SxProps<Theme> = {
  display: 'flex',
  gap: 1.5,
  mt: 2,
  overflowX: 'auto',
  pb: 1,
};

export const getThumbnailBoxStyles = (backgroundColor: string, isActive: boolean): SxProps<Theme> => ({
  width: { xs: 64, sm: 80 },
  height: { xs: 64, sm: 80 },
  borderRadius: 3,
  backgroundColor,
  border: '2px solid',
  borderColor: isActive ? 'text.primary' : 'transparent',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  p: 1,
  flexShrink: 0,
  position: 'relative',
  transition: 'border-color 0.2s ease, transform 0.2s ease',
  '&:hover': {
    transform: 'scale(1.04)',
  },
});

export const thumbnailImageWrapperStyles: SxProps<Theme> = {
  position: 'relative',
  width: '80%',
  height: '80%',
};

