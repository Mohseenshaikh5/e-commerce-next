import { SxProps, Theme } from '@mui/material';

export const containerSx: SxProps<Theme> = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 0.5,
};

export const starGroupSx: SxProps<Theme> = {
  display: 'flex',
  color: 'primary.main',
};

export const countTextSx: SxProps<Theme> = {
  color: 'text.secondary',
  fontSize: '0.8125rem',
  fontWeight: 500,
  ml: 0.25,
};

