import { SxProps, Theme } from '@mui/material';

export const freeShippingBarRootSx: SxProps<Theme> = {
  mb: 3,
};

export const alertHeaderSx: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  gap: 1,
  mb: 1,
};

export const progressSx: SxProps<Theme> = {
  height: 6,
  borderRadius: 3,
  backgroundColor: 'blushSurface',
  '& .MuiLinearProgress-bar': {
    borderRadius: 3,
  },
};

