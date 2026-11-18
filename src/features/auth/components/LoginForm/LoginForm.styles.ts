import { SxProps, Theme } from '@mui/material';

export const formCardSx: SxProps<Theme> = {
  borderRadius: 1,
  border: '1px solid',
  borderColor: 'divider',
  p: 3.5,
  backgroundColor: '#FFFFFF',
};

export const tabsSx: SxProps<Theme> = {
  mb: 3,
  borderBottom: '1px solid',
  borderColor: 'divider',
};

export const tabItemSx: SxProps<Theme> = {
  fontWeight: 600,
};

export const formFieldsSx: SxProps<Theme> = {
  display: 'flex',
  flexDirection: 'column',
  gap: 2.5,
};

export const submitButtonSx: SxProps<Theme> = {
  borderRadius: '999px',
  py: 1.25,
  mt: 1,
};

export const demoContainerSx: SxProps<Theme> = {
  mt: 3,
  pt: 2,
  borderTop: '1px solid',
  borderColor: 'divider',
  textAlign: 'center',
};

export const demoButtonSx: SxProps<Theme> = {
  borderRadius: '999px',
};

