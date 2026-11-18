import { SxProps, Theme } from '@mui/material';

export const shellRootStyles: SxProps<Theme> = {
  display: 'flex',
  flexDirection: 'column',
  minHeight: '100vh',
  backgroundColor: 'background.default',
};

export const mainContentStyles: SxProps<Theme> = {
  flexGrow: 1,
};

