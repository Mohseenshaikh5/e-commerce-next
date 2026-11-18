import { SxProps, Theme } from '@mui/material';

export const imageContainerSx = (size: number | string): SxProps<Theme> => ({
  width: size,
  height: size,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  position: 'relative',
  filter: 'drop-shadow(0px 8px 16px rgba(42, 30, 30, 0.08))',
  transition: 'transform 0.3s ease',
});

export const svgContainerSx = (size: number | string): SxProps<Theme> => ({
  width: size,
  height: size,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
});

