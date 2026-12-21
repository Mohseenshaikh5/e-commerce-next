import { SxProps, Theme } from '@mui/material';

export const getRowContainerSx = (compact: boolean): SxProps<Theme> => ({
  display: 'flex',
  alignItems: 'center',
  gap: { xs: 1.5, sm: 2 },
  py: compact ? 1.5 : 2,
  borderBottom: '1px solid',
  borderColor: 'divider',
});

export const getThumbnailSx = (
  tintBg?: string,
  compact?: boolean
): SxProps<Theme> => ({
  width: compact ? 64 : 76,
  height: compact ? 64 : 76,
  borderRadius: 3,
  backgroundColor: tintBg || 'blushSurface',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  textDecoration: 'none',
  position: 'relative',
  overflow: 'hidden',
  p: 0.5,
});

export const thumbnailImageWrapperSx: SxProps<Theme> = {
  position: 'relative',
  width: '120%',
  height: '120%',
};

export const detailsBoxSx: SxProps<Theme> = {
  flexGrow: 1,
  minWidth: 0,
};

export const getNameTextSx = (compact: boolean): SxProps<Theme> => ({
  fontWeight: 600,
  fontSize: compact ? '0.875rem' : '0.9375rem',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  '&:hover': { color: 'primary.main' },
});

export const secondaryTextSx: SxProps<Theme> = {
  color: 'text.secondary',
  display: 'block',
  mt: 0.25,
};

export const removeButtonSx: SxProps<Theme> = {
  p: 0.5,
  ml: -0.5,
  minHeight: 36,
  minWidth: 44,
  color: 'text.secondary',
  fontSize: '0.75rem',
  textDecoration: 'underline',
  mt: 0.25,
  '&:hover': {
    backgroundColor: 'transparent',
    color: 'error.main',
  },
};

export const stepperColumnSx: SxProps<Theme> = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-end',
  gap: 1,
};

export const getPriceTextSx = (compact: boolean): SxProps<Theme> => ({
  fontWeight: 700,
  fontSize: compact ? '0.875rem' : '1rem',
  color: 'text.primary',
});

